#!/bin/bash

# Torre de Hanói - Script de Deploy AWS
set -e

# Configurações
STACK_NAME="torre-hanoi"
REGION="us-east-1"
ENVIRONMENT=${1:-dev}
S3_BUCKET="${STACK_NAME}-deployment-${ENVIRONMENT}-$(date +%s)"

echo "🚀 Iniciando deploy da Torre de Hanói..."
echo "Environment: $ENVIRONMENT"
echo "Region: $REGION"
echo "Stack: $STACK_NAME-$ENVIRONMENT"

# Verificar se AWS CLI está configurado
if ! aws sts get-caller-identity > /dev/null 2>&1; then
    echo "❌ AWS CLI não configurado. Execute: aws configure"
    exit 1
fi

# Criar bucket para deployment se não existir
echo "📦 Criando bucket de deployment..."
aws s3 mb s3://$S3_BUCKET --region $REGION || true

# Build das funções Lambda
echo "🔨 Fazendo build das funções Lambda..."
mkdir -p lambda/game-move lambda/game-complete lambda/leaderboard

# Função Game Move
cat > lambda/game-move/index.js << 'EOF'
const AWS = require('aws-sdk');
const dynamodb = new AWS.DynamoDB.DocumentClient();

exports.handler = async (event) => {
    const headers = {
        'Access-Control-Allow-Origin': process.env.CORS_ORIGIN,
        'Access-Control-Allow-Headers': 'Content-Type',
        'Content-Type': 'application/json'
    };

    try {
        const { sessionId, playerId, from, to, moveCount } = JSON.parse(event.body);
        
        const params = {
            TableName: process.env.SESSIONS_TABLE,
            Key: { sessionId },
            UpdateExpression: 'SET moveCount = :moveCount, lastMove = :lastMove, updatedAt = :updatedAt',
            ExpressionAttributeValues: {
                ':moveCount': moveCount,
                ':lastMove': { from, to },
                ':updatedAt': new Date().toISOString()
            }
        };

        await dynamodb.update(params).promise();

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({ success: true, moveCount })
        };
    } catch (error) {
        console.error('Error:', error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ error: 'Internal server error' })
        };
    }
};
EOF

# Função Game Complete
cat > lambda/game-complete/index.js << 'EOF'
const AWS = require('aws-sdk');
const dynamodb = new AWS.DynamoDB.DocumentClient();

exports.handler = async (event) => {
    const headers = {
        'Access-Control-Allow-Origin': process.env.CORS_ORIGIN,
        'Access-Control-Allow-Headers': 'Content-Type',
        'Content-Type': 'application/json'
    };

    try {
        const { sessionId, playerId, diskCount, moveCount, completedAt } = JSON.parse(event.body);
        const minMoves = Math.pow(2, diskCount) - 1;
        const efficiency = (minMoves / moveCount * 100).toFixed(1);

        // Atualizar estatísticas do jogador
        const statsParams = {
            TableName: process.env.STATS_TABLE,
            Key: { playerId },
            UpdateExpression: 'ADD gamesCompleted :inc, totalMoves :moves SET lastGame = :lastGame',
            ExpressionAttributeValues: {
                ':inc': 1,
                ':moves': moveCount,
                ':lastGame': {
                    diskCount,
                    moveCount,
                    efficiency: parseFloat(efficiency),
                    completedAt
                }
            }
        };

        await dynamodb.update(statsParams).promise();

        // Atualizar leaderboard se for um bom score
        if (efficiency >= 80) {
            const leaderboardParams = {
                TableName: process.env.LEADERBOARD_TABLE,
                Item: {
                    gameType: `${diskCount}-disks`,
                    score: moveCount,
                    playerId,
                    efficiency: parseFloat(efficiency),
                    completedAt
                }
            };

            await dynamodb.put(leaderboardParams).promise();
        }

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({ 
                success: true, 
                efficiency: parseFloat(efficiency),
                minMoves 
            })
        };
    } catch (error) {
        console.error('Error:', error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ error: 'Internal server error' })
        };
    }
};
EOF

# Função Leaderboard
cat > lambda/leaderboard/index.js << 'EOF'
const AWS = require('aws-sdk');
const dynamodb = new AWS.DynamoDB.DocumentClient();

exports.handler = async (event) => {
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Content-Type': 'application/json'
    };

    try {
        const { diskCount = '3' } = event.queryStringParameters || {};
        
        const params = {
            TableName: process.env.LEADERBOARD_TABLE,
            KeyConditionExpression: 'gameType = :gameType',
            ExpressionAttributeValues: {
                ':gameType': `${diskCount}-disks`
            },
            ScanIndexForward: true,
            Limit: 100
        };

        const result = await dynamodb.query(params).promise();

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
                leaderboard: result.Items,
                count: result.Count
            })
        };
    } catch (error) {
        console.error('Error:', error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ error: 'Internal server error' })
        };
    }
};
EOF

# Package.json para as funções
cat > lambda/game-move/package.json << 'EOF'
{
  "name": "game-move",
  "version": "1.0.0",
  "dependencies": {
    "aws-sdk": "^2.1000.0"
  }
}
EOF

cp lambda/game-move/package.json lambda/game-complete/
cp lambda/game-move/package.json lambda/leaderboard/

# Deploy da infraestrutura
echo "☁️ Fazendo deploy da infraestrutura..."
sam build --template-file template.yaml

sam deploy \
    --template-file .aws-sam/build/template.yaml \
    --stack-name "$STACK_NAME-$ENVIRONMENT" \
    --s3-bucket $S3_BUCKET \
    --capabilities CAPABILITY_IAM \
    --parameter-overrides \
        Environment=$ENVIRONMENT \
    --region $REGION \
    --no-fail-on-empty-changeset

# Obter outputs
echo "📋 Obtendo informações do deploy..."
CLOUDFRONT_URL=$(aws cloudformation describe-stacks \
    --stack-name "$STACK_NAME-$ENVIRONMENT" \
    --region $REGION \
    --query 'Stacks[0].Outputs[?OutputKey==`CloudFrontURL`].OutputValue' \
    --output text)

API_URL=$(aws cloudformation describe-stacks \
    --stack-name "$STACK_NAME-$ENVIRONMENT" \
    --region $REGION \
    --query 'Stacks[0].Outputs[?OutputKey==`APIGatewayURL`].OutputValue' \
    --output text)

USER_POOL_ID=$(aws cloudformation describe-stacks \
    --stack-name "$STACK_NAME-$ENVIRONMENT" \
    --region $REGION \
    --query 'Stacks[0].Outputs[?OutputKey==`UserPoolId`].OutputValue' \
    --output text)

USER_POOL_CLIENT_ID=$(aws cloudformation describe-stacks \
    --stack-name "$STACK_NAME-$ENVIRONMENT" \
    --region $REGION \
    --query 'Stacks[0].Outputs[?OutputKey==`UserPoolClientId`].OutputValue' \
    --output text)

# Upload dos arquivos frontend
echo "📤 Fazendo upload dos arquivos frontend..."
BUCKET_NAME=$(aws cloudformation describe-stacks \
    --stack-name "$STACK_NAME-$ENVIRONMENT" \
    --region $REGION \
    --query 'Stacks[0].Resources[?LogicalResourceId==`FrontendBucket`].PhysicalResourceId' \
    --output text)

aws s3 sync ../ s3://$BUCKET_NAME/ \
    --exclude "infrastructure/*" \
    --exclude ".git/*" \
    --exclude "lambda/*" \
    --exclude ".aws-sam/*" \
    --cache-control "max-age=31536000" \
    --region $REGION

# Invalidar cache do CloudFront
echo "🔄 Invalidando cache do CloudFront..."
DISTRIBUTION_ID=$(echo $CLOUDFRONT_URL | sed 's/https:\/\///' | sed 's/\.cloudfront\.net//')
aws cloudfront create-invalidation \
    --distribution-id $DISTRIBUTION_ID \
    --paths "/*" \
    --region $REGION > /dev/null

echo ""
echo "✅ Deploy concluído com sucesso!"
echo ""
echo "🌐 URLs:"
echo "   Frontend: $CLOUDFRONT_URL"
echo "   API:      $API_URL"
echo ""
echo "🔐 Cognito:"
echo "   User Pool ID:        $USER_POOL_ID"
echo "   User Pool Client ID: $USER_POOL_CLIENT_ID"
echo ""
echo "🧹 Limpando bucket temporário..."
aws s3 rb s3://$S3_BUCKET --force --region $REGION

echo "🎮 Aplicação Torre de Hanói está online!"