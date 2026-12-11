# Manual completo — padrão de Player WKG Play

**Finalidade:** permitir criar, manter e auditar qualquer player WKG Play sem
perder o padrão visual, a origem correta da rádio ou a segurança dos comandos.

**Fonte de verdade por domínio**

- **AzuraCast:** rádio, shortcode, áudio, Now Playing e comando de avanço.
- **GitHub Pages (`grupowkg/grupowkg.github.io`):** interface pública do player.
- **Supabase:** funções de borda para ações públicas que exigem segredo.
- **CRM (LeadConnector/WeSales):** atendimento e registro das solicitações.

Nunca gravar tokens, chaves de API ou senhas neste manual, no GitHub ou no
JavaScript enviado ao navegador.

---

## 1. Arquitetura do player

O projeto é `projects/wkg-play-player/`, publicado em:

`https://player.wkgplay.com.br/<slug>/`

Há dois níveis de arquivo:

1. **Núcleo compartilhado:** `index.html` na raiz. Contém layout, player,
   reconexão, Now Playing, histórico, controles e formulários.
2. **Wrapper por rádio:** `<slug>/index.html`. Define somente a configuração
   daquela rota e carrega o núcleo usando `fetch('../')`.

Essa separação evita copiar lógica para cada rádio. Alterações no núcleo devem
ser testadas com cuidado pois atingem os wrappers que o consomem. Configurações
exclusivas pertencem ao wrapper.

### Dados que precisam ser resolvidos antes de criar ou alterar uma rota

1. Nome comercial e rota pública desejada.
2. Nome real da estação no AzuraCast.
3. **Shortcode real**, obtido pela resposta
   `GET https://radios.wkgplay.com.br/api/nowplaying/<shortcode>` para estações
   Verone (ou pela origem legada autorizada quando aplicável).
4. ID da estação, apenas quando houver comando administrativo como avanço.
5. Origem AzuraCast atribuída à estação.

Não deduzir shortcode pelo nome da rádio. Um player só é considerado pronto
depois que Now Playing e bytes de áudio responderem pela origem atribuída.

---

## 2. Configuração do wrapper

Exemplo conceitual para uma rádio já confirmada no Azura:

```js
window.__WKG_PLAYER_CONFIG = {
  clientKey: 'slug-publico',
  stationSlug: 'shortcode_real_do_azura',
  origin: 'https://radios.wkgplay.com.br',
  stationId: 42, // somente se o botão Próxima estiver habilitado
  skipEndpoint: 'https://<projeto>.supabase.co/functions/v1/skip-player-track',
  requestLayout: true,
  backgroundAudioPilot: true,
  manifestPath: '/slug-publico/manifest.webmanifest',
  serviceWorkerPath: '/slug-publico/service-worker.js'
};
```

`stationId` e `skipEndpoint` não são genéricos: somente usar depois de
confirmar a estação e configurar o relay para aquele destino. Não usar fonte
externa de contingência em uma rota cujo padrão é AzuraCast.

---

## 3. Layout aprovado do player de rádio

O visual base é fundo preto, detalhes laranja, logo branca e rodapé:

`© 2026 Grupo WKG. Todos os direitos reservados.`

No card do player, a disposição aprovada é:

1. Arte/capa da rádio.
2. Nome da rádio e faixa atual.
3. Três controles em uma única linha: **play/pause → próxima → volume**.
4. Barra de progresso abaixo.

Os três controles são círculos do mesmo tamanho, laranja, com ícones pretos
chapados. Não usar emojis: eles variam por sistema operacional e podem ganhar
cor, sombra ou efeito 3D. Usar SVG inline monocromático com `currentColor`.

O botão de volume abre a régua de volume em popover. Assim, os controles
mantêm a mesma geometria sem perder ajuste fino.

### Barra de progresso real

O progresso não deve ser decorativo/fixo. O núcleo recebe
`now_playing.played_at` e `now_playing.duration` do Now Playing do Azura,
calcula o tempo transcorrido pelo relógio do navegador e atualiza a barra a
cada segundo. O Now Playing é relido a cada 15 segundos para capturar a troca
de faixa, atualizar duração, título, arte e histórico.

Para transmissões sem duração confiável, exibir `00:00` e barra vazia; nunca
inventar percentual.

---

## 4. Reprodução e reconexão

O player deve usar `station.listen_url` retornada pelo endpoint de Now Playing.
Não montar uma URL por adivinhação quando a resposta oficial fornecer a URL.

O núcleo atual inclui:

- play/pause manual;
- retentativa após 2 s, com backoff até 30 s;
- tolerância de 12 s de buffering;
- nenhuma reconexão após pausa manual;
- atualização de Media Session e suporte de áudio em segundo plano quando o
  wrapper habilita o piloto;
- atualização de metadata/histórico a cada 15 s.

Validar uma nova rota em três níveis: página pública HTTP 200, endpoint
Now Playing HTTP 200 e recebimento de bytes de áudio do stream. Página 200,
isoladamente, não prova reprodução.

---

## 5. Botão “Próxima” — avanço global seguro

O botão avança a faixa atual **para todos os ouvintes** da estação. No Azura,
o comando validado é:

`POST /api/station/<stationId>/backend/skip`

### Por que GitHub Pages não chama o Azura diretamente

GitHub Pages é estático. A chave administrativa do Azura não pode ir para o
navegador, pois qualquer visitante poderia copiá-la e controlar as rádios.
Portanto, o botão público chama um **relay seguro** e o relay chama o Azura.

### Implementação atual

Arquivo-fonte: `supabase/functions/skip-player-track/index.ts`.

O relay:

1. aceita apenas `POST` do origin `https://player.wkgplay.com.br`;
2. aceita apenas o slug e ID autorizados pelo código;
3. lê `AZURA_VERONE_BASE_URL` e `AZURA_VERONE_API_KEY` como segredos da Edge
   Function;
4. envia o `POST .../backend/skip` ao Azura;
5. devolve somente o estado público da operação, nunca a chave;
6. aplica contenção de 3 s na instância para impedir duplo clique acidental sem bloquear o próximo avanço solicitado.

O controle de 3 s atual é por instância da Function; para uma limitação global
durável entre instâncias, implementar uma guarda transacional no banco quando
o acesso à migração estiver disponível. Não expor a chave como alternativa.

### Criando o botão para uma nova rádio

1. Validar shortcode, origem e ID da estação.
2. Restringir no relay o par exato `radio_slug` + `station_id` da nova rádio.
3. Publicar a Function com os segredos já configurados no ambiente, sem gravá-
   los no repositório.
4. Inserir `stationId` e `skipEndpoint` no wrapper daquela rota.
5. Testar o relay conscientemente: o teste avança a música para todos.
6. Reler Now Playing e confirmar que a faixa mudou antes de concluir.

Não habilitar o botão apenas visualmente: se o relay não estiver publicado e
validado, manter o botão oculto.

---

## 6. Formulário “Solicitar alteração” e CRM

O formulário é um piloto do Fitness no núcleo compartilhado, habilitado pelo
wrapper com `requestLayout: true`. O fluxo de gravação coleta:

1. texto da gravação;
2. autorização para ajuste de texto;
3. prazo de veiculação;
4. frequência;
5. revisão e envio.

O navegador chama a Edge Function `submit-player-request`. A Function valida
origin, tipo, tamanho e rota do pedido; grava a solicitação na fila e, para o
piloto autorizado, faz a ponte com CRM:

1. encontra o contato pela URL exata do player;
2. encontra a oportunidade no funil autorizado;
3. move o card para **Solicitações do Player**;
4. cria uma nota **Solicitação do player** com todos os campos e protocolo;
5. relê a oportunidade para comprovar o estágio.

O cliente não recebe a credencial do CRM nem do banco. Erros devem ser
registrados pela Function e retornar mensagem genérica ao navegador.

Antes de expandir esse formulário para outra rádio, confirmar o contato,
oportunidade, funil, etapa e URL exata; não reutilizar IDs do Fitness por
suposição.

---

## 7. Publicação segura

### GitHub Pages

1. Conferir mudanças limitadas aos arquivos solicitados.
2. Rodar verificação de sintaxe do JavaScript e `git diff --check`.
3. Executar `git fetch origin master`.
4. Confirmar que `master` local e `origin/master` não divergiram.
5. Fazer commit somente dos arquivos da alteração.
6. Publicar com `git push origin master`, sem force.
7. Reler a página pública com cache-buster até a CDN entregar a versão nova.

### Supabase

1. Usar token temporário, com menor privilégio possível, apenas durante a
   publicação.
2. Guardar URL e chave do Azura somente como Edge Function Secrets.
3. Publicar a Function pelo caminho canônico
   `supabase/functions/<nome>/index.ts`.
4. Validar o endpoint com origin permitido; em caso de ação global, validar
   também a releitura do estado no Azura.
5. Revogar o token temporário após a publicação.

---

## 8. Checklist de encerramento

- [ ] estação, shortcode, origem e ID confirmados;
- [ ] Now Playing e bytes de áudio validados;
- [ ] player usa a origem Azura correta, sem fallback indevido;
- [ ] controles mantêm o padrão visual aprovado;
- [ ] progresso usa `played_at` + `duration` reais;
- [ ] relay de avanço protege a chave e foi validado;
- [ ] formulário/CRM, se habilitado, registra nota e estágio corretos;
- [ ] GitHub Pages público relido após propagação;
- [ ] token temporário revogado quando não for mais necessário.
