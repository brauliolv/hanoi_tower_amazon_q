# Arquitetura AWS - Torre de Hanói

## Visão Geral
Arquitetura serverless global para 1000 usuários simultâneos com ranking e estatísticas.

## Requisitos Atendidos
- ✅ 1000 usuários simultâneos
- ✅ Ranking/Leaderboard global
- ✅ Estatísticas dos jogadores
- ✅ Aplicação global (multi-região)
- ✅ Soluções serverless (custo otimizado)

## Componentes Principais

### 1. Frontend (Camada de Apresentação)
- **Amazon S3**: Hospedagem dos arquivos estáticos (HTML, CSS, JS)
- **Amazon CloudFront**: CDN global para baixa latência
- **AWS Certificate Manager**: Certificado SSL/TLS gratuito
- **Route 53**: DNS e roteamento de tráfego

### 2. Backend API (Camada de Aplicação)
- **API Gateway**: Endpoint REST/WebSocket para APIs
- **AWS Lambda**: Funções serverless para lógica de negócio
- **Lambda@Edge**: Processamento próximo aos usuários

### 3. Dados (Camada de Persistência)
- **DynamoDB**: Banco NoSQL para dados de jogo
- **ElastiCache**: Cache Redis para sessões ativas
- **S3**: Backup e arquivamento de dados históricos

### 4. Monitoramento e Observabilidade
- **CloudWatch**: Logs, métricas e alertas
- **X-Ray**: Rastreamento distribuído
- **AWS Config**: Conformidade e auditoria

### 5. Segurança
- **WAF**: Proteção contra ataques web
- **Cognito**: Autenticação e autorização (opcional)
- **IAM**: Controle de acesso granular
- **Secrets Manager**: Gerenciamento de credenciais

## Arquitetura Detalhada

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Usuários      │────│   CloudFront     │────│      S3         │
│   Globais       │    │   (CDN Global)   │    │  (Frontend)     │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                                │
                                ▼
                       ┌──────────────────┐
                       │   API Gateway    │
                       │  (REST/WebSocket)│
                       └──────────────────┘
                                │
                                ▼
                       ┌──────────────────┐    ┌─────────────────┐
                       │   AWS Lambda     │────│   DynamoDB      │
                       │  (Game Logic)    │    │  (Game Data)    │
                       └──────────────────┘    └─────────────────┘
                                │
                                ▼
                       ┌──────────────────┐
                       │  ElastiCache     │
                       │  (Session Cache) │
                       └──────────────────┘
```

## Funcionalidades por Serviço

### Lambda Functions
1. **GameSession**: Gerenciar sessões de jogo
2. **GameStats**: Calcular e armazenar estatísticas
3. **Leaderboard**: Ranking de jogadores
4. **UserProfile**: Perfil e configurações do usuário

### DynamoDB Tables
1. **GameSessions**: Sessões ativas de jogo
2. **UserStats**: Estatísticas por usuário
3. **GlobalStats**: Estatísticas globais
4. **Leaderboard**: Rankings e recordes

### API Endpoints
```
GET    /api/game/session/{id}     # Obter sessão
POST   /api/game/session          # Criar nova sessão
PUT    /api/game/session/{id}     # Atualizar sessão
POST   /api/game/move             # Registrar movimento
GET    /api/stats/user/{id}       # Estatísticas do usuário
GET    /api/leaderboard           # Ranking global
```

## Escalabilidade

### Auto Scaling
- **Lambda**: Escala automaticamente (0-1000 execuções simultâneas)
- **DynamoDB**: Auto Scaling baseado em utilização
- **CloudFront**: Escala globalmente automaticamente
- **API Gateway**: Suporta milhões de requests por segundo

### Performance
- **CloudFront**: Cache global com TTL otimizado
- **ElastiCache**: Cache de sessões com TTL de 1 hora
- **DynamoDB**: Índices secundários para consultas rápidas
- **Lambda**: Cold start otimizado (<100ms)

## Resiliência

### Multi-AZ
- **DynamoDB**: Replicação automática multi-AZ
- **ElastiCache**: Cluster mode com failover
- **Lambda**: Execução em múltiplas AZs
- **S3**: Durabilidade 99.999999999%

### Backup e Recovery
- **DynamoDB**: Point-in-time recovery (35 dias)
- **S3**: Versionamento e Cross-Region Replication
- **Lambda**: Código versionado no S3
- **CloudFormation**: Infrastructure as Code

### Monitoramento
- **CloudWatch Alarms**: Alertas automáticos
- **Dead Letter Queues**: Tratamento de falhas
- **Circuit Breaker**: Padrão implementado no Lambda
- **Health Checks**: Route 53 health checks

## Segurança

### Proteção
- **WAF**: Rate limiting, geo-blocking, SQL injection
- **CloudFront**: HTTPS obrigatório, HSTS headers
- **API Gateway**: Throttling, API keys, CORS
- **Lambda**: VPC isolation (se necessário)

### Autenticação (Opcional)
- **Cognito User Pools**: Registro e login de usuários
- **Cognito Identity Pools**: Acesso temporário a recursos AWS
- **JWT Tokens**: Autenticação stateless
- **Social Login**: Google, Facebook, Amazon

## Custos Estimados (Mensal)

### Para 1000 Usuários Simultâneos (~30K usuários/mês)
- **S3 + CloudFront**: $15 (global CDN)
- **Lambda**: $25 (1000 concurrent executions)
- **DynamoDB**: $40 (com Global Tables)
- **API Gateway**: $15 (WebSocket + REST)
- **ElastiCache**: $20 (Redis cluster)
- **CloudWatch**: $5 (logs e métricas)
- **WAF**: $10 (proteção global)
- **Route 53**: $5 (DNS global)
- **Total Estimado: ~$135/mês**

### Otimizações de Custo
- DynamoDB On-Demand (paga por uso)
- Lambda Provisioned Concurrency apenas em horários de pico
- CloudFront cache otimizado (TTL longo para assets)
- ElastiCache com reserva de 1 ano (-30%)

## Implementação Faseada

### Fase 1: MVP (2-3 semanas)
- Deploy estático no S3 + CloudFront
- API básica com Lambda + DynamoDB
- Funcionalidades: salvar/carregar jogo

### Fase 2: Melhorias (2-3 semanas)
- Sistema de usuários com Cognito
- Estatísticas e leaderboard
- Cache com ElastiCache

### Fase 3: Otimizações (1-2 semanas)
- Monitoramento completo
- Testes de carga
- Otimizações de performance

## Vantagens para seus Requisitos

1. **1000 Usuários Simultâneos**: Lambda auto-scale + DynamoDB on-demand
2. **Leaderboard Global**: DynamoDB Global Tables + ElastiCache
3. **Estatísticas Detalhadas**: Agregação em tempo real
4. **Aplicação Global**: Multi-região com failover automático
5. **Serverless**: Custo otimizado (~$135/mês)
6. **Baixa Latência**: CloudFront + Edge computing
7. **Alta Disponibilidade**: 99.99% SLA garantido
8. **Tempo Real**: WebSocket para updates instantâneos

## Métricas de Performance Esperadas

- **Latência**: <100ms (99th percentile)
- **Disponibilidade**: 99.99% uptime
- **Throughput**: 10,000 requests/segundo
- **Concurrent Users**: 1000+ simultâneos
- **Global Coverage**: <200ms em qualquer região
- **Leaderboard Updates**: <5 segundos
- **Real-time Notifications**: <1 segundo