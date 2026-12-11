# Locução instantânea — regra operacional V2.0

Cada solicitação confirmada pelo cliente gera **uma única veiculação**.

- O áudio é criado, enviado à pasta própria da rádio e associado à sua fila
  `Locucao Instantanea` somente para rastreabilidade.
- A veiculação acontece exclusivamente pela injeção direta
  `interrupting_requests.push` no AutoDJ.
- A fila deve permanecer com `backend_options` `interrupt` e `single_track`,
  sem agenda, sem pedidos e com `is_enabled: false`.
- A fila desabilitada não é uma playlist de programação; ela não pode tocar por
  frequência, por minuto ou por rotação automática.
- Repetir o mesmo texto somente é permitido quando houver um **novo pedido** do
  cliente. Cada novo pedido resulta em uma nova injeção única.

Antes de expor o botão em uma rádio, reler a fila e confirmar todos esses
campos. Nunca validar a execução ao vivo fora das estações autorizadas para
teste.
