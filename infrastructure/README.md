# Infraestrutura AWS - Torre de Hanói

## Visão Geral

Infraestrutura serverless completa para a aplicação Torre de Hanói usando AWS SAM (Serverless Application Model).

## Arquitetura Implementada

### Frontend
- **S3**: Hospedagem de arquivos estáticos
- **CloudFront**: CDN global com cache otimizado
- **WAF**: Proteção contra ataques web

### Backend
- **API Gateway**: Endpoints REST com CORS
- **Lambda**: 3 funções serverless
- **DynamoDB**: 3 tabelas NoSQL
- **Cognito**: Autenticação de usuários

### Cache e Rede
- **ElastiCache**: Redis para sessões ativas
- **VPC**: Rede privada para Redis

## Recursos Criados

### Tabelas DynamoDB
1. **GameSessions**: Sessões ativas de jogo (TTL 2h)
2. **PlayerStats**: Estatísticas dos jogadores
3. **Leaderboard**: Ranking por número de discos

### Funções Lambda
1. **GameMove**: Registra movimentos do jogo
2. **GameComplete**: Finaliza jogo e atualiza stats
3. **Leaderboard**: Retorna ranking global

### APIs
- `POST /api/game/move` - Registrar movimento
- `POST /api/game/complete` - Finalizar jogo
- `GET /api/leaderboard` - Obter ranking

## Pré-requisitos

1. **AWS CLI** configurado
```bash
aws configure
```

2. **SAM CLI** instalado
```bash
pip install aws-sam-cli
```

3. **Node.js** 18+ para as funções Lambda

## Deploy

### Deploy Completo
```bash
cd infrastructure
./deploy.sh [environment]
```

Ambientes disponíveis: `dev`, `staging`, `prod`

### Deploy Manual
```bash
# Build
sam build

# Deploy
sam deploy --guided
```

## Configuração

### Variáveis de Ambiente
- `ENVIRONMENT`: Ambiente (dev/staging/prod)
- `CORS_ORIGIN`: Origem permitida para CORS
- `SESSIONS_TABLE`: Nome da tabela de sessões
- `STATS_TABLE`: Nome da tabela de estatísticas
- `LEADERBOARD_TABLE`: Nome da tabela de ranking

### Parâmetros do Template
- `Environment`: Ambiente de deploy
- `DomainName`: Domínio da aplicação

## Custos Estimados

### Desenvolvimento (dev)
- **S3**: $1/mês
- **CloudFront**: $5/mês
- **Lambda**: $2/mês
- **DynamoDB**: $3/mês
- **API Gateway**: $1/mês
- **Total**: ~$12/mês

### Produção (1000 usuários simultâneos)
- **S3**: $5/mês
- **CloudFront**: $20/mês
- **Lambda**: $25/mês
- **DynamoDB**: $40/mês
- **API Gateway**: $15/mês
- **ElastiCache**: $20/mês
- **WAF**: $10/mês
- **Total**: ~$135/mês

## Monitoramento

### CloudWatch Dashboards
- Métricas de Lambda (duração, erros, invocações)
- Métricas de DynamoDB (RCU/WCU, throttling)
- Métricas de CloudFront (cache hit ratio, origem)
- Métricas de API Gateway (latência, erros)

### Alarmes Configurados
- Lambda errors > 5%
- DynamoDB throttling > 0
- API Gateway 5xx errors > 1%
- CloudFront 4xx/5xx errors > 5%

## Segurança

### Implementado
- **WAF**: Rate limiting (2000 req/min por IP)
- **HTTPS**: Obrigatório via CloudFront
- **CORS**: Configurado para domínio específico
- **IAM**: Princípio de menor privilégio
- **Encryption**: At-rest e in-transit

### Cognito
- **User Pool**: Gerenciamento de usuários
- **Password Policy**: Mínimo 8 caracteres
- **Auto-verification**: Via email

## Backup e Recovery

### DynamoDB
- **Point-in-time Recovery**: Habilitado (35 dias)
- **Backup automático**: Diário
- **Cross-region replication**: Para produção

### S3
- **Versioning**: Habilitado
- **Lifecycle**: Arquivos antigos para IA após 30 dias

## Troubleshooting

### Erros Comuns

1. **Deploy falha com "bucket already exists"**
```bash
# O script cria bucket único automaticamente
# Se persistir, mude STACK_NAME no deploy.sh
```

2. **Lambda timeout**
```bash
# Aumente timeout no template.yaml
Timeout: 60
```

3. **CORS errors**
```bash
# Verifique CORS_ORIGIN nas variáveis de ambiente
# Deve corresponder ao domínio do CloudFront
```

### Logs
```bash
# Logs das funções Lambda
sam logs -n GameMoveFunction --stack-name torre-hanoi-dev

# Logs do API Gateway
aws logs describe-log-groups --log-group-name-prefix "/aws/apigateway/"
```

## Cleanup

### Remover Stack
```bash
aws cloudformation delete-stack --stack-name torre-hanoi-dev
```

### Limpar S3 Buckets
```bash
# Listar buckets do projeto
aws s3 ls | grep torre-hanoi

# Remover conteúdo e bucket
aws s3 rb s3://bucket-name --force
```

## Próximos Passos

### Melhorias Futuras
1. **Multi-região**: Deploy em US, EU, ASIA
2. **CI/CD**: Pipeline com GitHub Actions
3. **Monitoring**: Dashboards customizados
4. **Performance**: Lambda Provisioned Concurrency
5. **Analytics**: Kinesis Data Streams

### Otimizações
1. **DynamoDB**: Global Tables para multi-região
2. **Lambda**: Layers para dependências compartilhadas
3. **CloudFront**: Custom cache policies
4. **API Gateway**: Caching habilitado