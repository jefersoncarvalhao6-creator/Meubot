const { 
    Client, 
    GatewayIntentBits, 
    ActionRowBuilder, 
    ButtonBuilder, 
    ButtonStyle, 
    ChannelType, 
    PermissionFlagsBits, 
    EmbedBuilder,
    UserSelectMenuBuilder
} = require('discord.js');

// COLOQUE SEUS DADOS AQUI DENTRO DAS ASPAS:
const TOKEN_DO_BOT = "COLE_AQUI_O_TOKEN_DO_SEU_BOT"; 
const CARGO_MIDDLEMAN_ID = "COLE_AQUI_O_ID_DO_CARGO_MIDDLEMAN"; 
const LINK_DO_BANNER = "https://imgur.com"; 

const client = new Client({ 
    intents: [
        GatewayIntentBits.Guilds, 
        GatewayIntentBits.GuildMessages, 
        GatewayIntentBits.MessageContent
    ] 
});

client.once('ready', () => {
    console.log(`🚀 Bot ativo como: ${client.user.tag}`);
});

client.on('messageCreate', async (message) => {
    if (message.content === '!setup' && message.member.permissions.has(PermissionFlagsBits.Administrator)) {
        await message.delete().catch(() => {});

        const embed = new EmbedBuilder()
            .setDescription('Abra Seu Ticket Para Realizar Suas Trocas ou Vendas Com a Maior Segurança e Conforto Possível.')
            .setImage(LINK_DO_BANNER) 
            .setColor('#1A1C2C')
            .setFooter({ text: 'Feito por YURI22 STORE' });

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('mid_troca')
                .setLabel('Trocas entre membros')
                .setEmoji('🤝')
                .setStyle(ButtonStyle.Primary),
            new ButtonBuilder()
                .setCustomId('mid_venda')
                .setLabel('Vendas entre membros')
                .setEmoji('💸')
                .setStyle(ButtonStyle.Success)
        );

        await message.channel.send({ embeds: [embed], components: [row] });
    }
});

client.on('interactionCreate', async (interaction) => {
    if (interaction.isButton() && (interaction.customId === 'mid_troca' || interaction.customId === 'mid_venda')) {
        await interaction.deferReply({ ephemeral: true });
        const tipo = interaction.customId === 'mid_troca' ? '🤝-troca' : '💸-venda';

        const canalTicket = await interaction.guild.channels.create({
            name: `${tipo}-${interaction.user.username}`,
            type: ChannelType.GuildText,
            permissionOverwrites: [
                { id: interaction.guild.roles.everyone.id, deny: [PermissionFlagsBits.ViewChannel] },
                { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.AttachFiles] },
                { id: CARGO_MIDDLEMAN_ID, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.AttachFiles] }
            ],
        });

        const embedInterno = new EmbedBuilder()
            .setTitle(`📌 Atendimento de Intermediação`)
            .setDescription(`Olá ${interaction.user}, bem-vindo ao seu chamado.\n\n` +
                            `1️⃣ Clique no botão **Adicionar Parceiro** abaixo para incluir a outra pessoa envolvida na negociação.\n` +
                            `2️⃣ Aguarde um <@&${CARGO_MIDDLEMAN_ID}> disponível para acompanhar o processo com segurança.`)
            .setColor('#5865F2')
            .setTimestamp();

        const rowAcoes = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('ticket_add_membro').setLabel('Adicionar Parceiro').setEmoji('➕').setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId('ticket_fechar').setLabel('Fechar Ticket').setEmoji('🔒').setStyle(ButtonStyle.Danger)
        );

        await canalTicket.send({ content: `<@&${CARGO_MIDDLEMAN_ID}> | ${interaction.user}`, embeds: [embedInterno], components: [rowAcoes] });
        await interaction.editReply({ content: `✅ Seu canal de intermediação foi criado: ${canalTicket}`, ephemeral: true });
    }

    if (interaction.isButton() && interaction.customId === 'ticket_add_membro') {
        const selectMenu = new UserSelectMenuBuilder().setCustomId('adicionar_usuario_resposta').setPlaceholder('Selecione o membro que fará o trade com você').setMaxValues(1);
        const rowSelect = new ActionRowBuilder().addComponents(selectMenu);
        await interaction.reply({ content: 'Selecione abaixo a pessoa que você quer convidar para este canal:', components: [rowSelect], ephemeral: true });
    }

    if (interaction.isUserSelectMenu() && interaction.customId === 'adicionar_usuario_resposta') {
        const usuarioSelecionado = interaction.users.first();
        if (usuarioSelecionado.bot) return interaction.reply({ content: '❌ Você não pode adicionar um bot.', ephemeral: true });

        await interaction.channel.permissionOverwrites.create(usuarioSelecionado.id, { ViewChannel: true, SendMessages: true, AttachFiles: true });
        await interaction.reply({ content: `✅ O usuário ${usuarioSelecionado} foi adicionado ao canal com sucesso!`, ephemeral: false });
    }

    if (interaction.isButton() && interaction.customId === 'ticket_fechar') {
        await interaction.reply({ content: '⏳ Deletando este canal em 5 segundos...' });
        setTimeout(async () => { await interaction.channel.delete().catch(() => {}); }, 5000);
    }
});

client.login(TOKEN_DO_BOT);
