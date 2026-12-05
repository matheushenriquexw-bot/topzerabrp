# Topzera — conta do jogador, Pix e acesso por servidor

## Manter
- Preservar a aparência da tela inicial e o perfil clean recém-criado.
- Manter preços atuais e as verificações de conta, IP e nick no teste gratuito.
- Deixar logs enviados pelo Lua para uma etapa futura, conforme o arquivo.

## Limitação que precisa ficar clara
O login por Discord **não é suportado atualmente no Lovable Cloud**. A orientação anterior estava incorreta. Não será usado um bot do Discord como substituto de login, nem será removido o acesso atual do administrador. Login exclusivo por Discord e foto automática do Discord ficam bloqueados por essa disponibilidade; o plano não promete ativá-los.

## 1. Teste gratuito e conta
- Mostrar o resgate do teste apenas quando o jogador estiver conectado.
- Ao identificar teste já utilizado, informar isso e oferecer os planos.
- Mostrar o perfil no canto superior direito quando conectado.

## 2. Whitelist por servidor
- Oferecer Brasil Roleplay 1, 3, 4 e 5 no perfil.
- Cada ativação associa servidor, nick, conta e acesso comprado, respeitando o limite do plano.
- Validar limites, propriedade do acesso, validade e bloqueios antes de ativar.
- Definir primeiro quantos servidores são permitidos nos planos de 7 dias, 30 dias, permanente e teste: pergunta enviada ao usuário, sem inventar limites.
- Atualizar a consulta pública para validar nick e servidor. Manter compatibilidade com a consulta antiga durante a adaptação do Lua, sem conceder acesso a um servidor não contratado.

## 3. Pix dentro do site
- Abrir o pagamento no próprio site com resumo do plano, QR Code, Copia e Cola e prazo de 30 minutos.
- Mostrar aguardando, aprovado, expirado e falha sem sair para uma tela de erro.
- Reaproveitar pedido Pix válido da mesma compra; não duplicar acesso quando houver confirmação repetida.
- A conta Mercado Pago precisa de chave Pix cadastrada e credenciais de produção para gerar um código pagável pelo banco. Verificar a conexão atual antes de implementar; a troca anterior de credenciais não foi concluída.
- Cartões permanecem no Checkout Pro: o pedido desta etapa é Pix e não requer coletar dados de cartão.

## 4. Pedidos não pagos em 30 minutos
- Definir o prazo no pagamento e retirar pedidos não concluídos da lista ao expirar.
- Antes de excluir, verificar no Mercado Pago se houve aprovação. Falha na consulta não autoriza exclusão.
- Guardar um registro mínimo de referência para tratar notificações atrasadas com segurança, sem deixar o pedido expirado na lista do jogador.
- Pedidos pagos não serão excluídos automaticamente nem contabilizados duas vezes.
- A retirada da lista ocorre ao atingir o prazo; a limpeza definitiva ocorre na próxima execução da rotina. Não prometer exclusão física no segundo exato.

## 5. Administração
- Listar e consultar contas, acessos por servidor e pedidos.
- Adicionar ou retirar dias, revogar acesso, bloquear e colocar em blacklist.
- Excluir pedidos não pagos com confirmação; preservar histórico financeiro de pedidos pagos.
- Consultar vendas e receita recebida. Não chamar receita de lucro sem dados de taxas e custos.
- Manter permissões verificadas em cada ação e impedir que o administrador retire seu próprio acesso.

## Detalhes técnicos
- Alterações aditivas no banco com permissões e políticas; dados existentes preservados.
- Funções autenticadas para alterações de conta, pedidos e whitelist; chamadas Mercado Pago somente no servidor.
- Uma confirmação idempotente compartilhada pelo webhook e pela verificação do pagamento na tela.
- Rotina protegida de reconciliação para limpeza de Pix expirado, com frequência e custo informados antes de ativar.
- Paginação das consultas administrativas para não truncar contas ou vendas.

## Validação
- Testar limites de servidor, acesso vencido, bloqueio, reutilização do Pix e prazo concreto de 30 minutos.
- Testar notificações repetidas e aprovação recebida perto da expiração.
- Conferir perfil, teste e administração com conta de teste conectada, no computador e celular.
- Compra real e autorização externa precisam da configuração disponível e de uma compra realizada pelo usuário; não criar cobrança real apenas para teste.

## Pendências antes da execução completa
1. Limites de servidores por plano: aguardando resposta do usuário.
2. Login Discord e avatar automático: indisponíveis no login gerenciado atual.
3. Pix pagável: verificar credenciais de produção e chave Pix cadastrada na conta Mercado Pago.
