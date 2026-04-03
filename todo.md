# RT - Feriados - TODO

## Backend - Schema e Banco de Dados
- [x] Criar tabela `favorites` para armazenar feriados favoritos dos usuários
- [x] Criar índices para otimizar queries de filtro por estado/cidade

## Backend - Procedures e Queries
- [x] Implementar procedure `holidays.list` para listar todos os feriados
- [x] Implementar procedure `holidays.getByYear` para filtrar por ano
- [x] Implementar procedure `holidays.getByYearMonth` para filtrar por ano e mês
- [x] Implementar procedure `holidays.search` para busca por nome/tipo
- [x] Implementar procedure `holidays.getByStateCity` para filtrar por estado/cidade
- [x] Implementar procedure `favorites.add` para adicionar feriado aos favoritos
- [x] Implementar procedure `favorites.remove` para remover feriado dos favoritos
- [x] Implementar procedure `favorites.list` para listar favoritos do usuário
- [x] Implementar procedure `favorites.isFavorite` para verificar se é favorito

## Frontend - Estrutura e Layout
- [x] Criar layout principal com navegação
- [x] Implementar página Home com visão geral
- [x] Criar componente de calendário interativo
- [x] Implementar barra de navegação com opções de filtro

## Frontend - Funcionalidades
- [x] Implementar visualização de calendário com feriados
- [x] Implementar listagem de feriados por ano
- [x] Implementar filtro por mês
- [x] Implementar busca por nome de feriado
- [x] Implementar filtro por estado
- [x] Implementar filtro por cidade
- [x] Implementar visualização detalhada de feriado
- [x] Implementar sistema de favoritos com integração ao backend
- [x] Implementar página de favoritos do usuário

## Frontend - Autenticação e UI
- [x] Implementar login/logout via Manus OAuth
- [x] Implementar exibição de usuário autenticado
- [x] Implementar proteção de rotas para usuários autenticados
- [x] Implementar feedback visual de favorito (coração/estrela)
- [x] Implementar loading states e error handling

## Testes
- [x] Escrever testes para procedures de feriados
- [x] Escrever testes para procedures de favoritos
- [x] Testar fluxo completo de autenticação
- [x] Testar filtros e busca

## Deploy e Finalização
- [ ] Validar responsividade em mobile
- [ ] Validar performance com grandes volumes de dados
- [ ] Fazer checkpoint final
