const { EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');
const config = require('./config');

function isGAAdmin(member) {
  if (!member) return false;
  const adminIds = Array.isArray(config.BOT_ADMIN_ID) ? config.BOT_ADMIN_ID : [config.BOT_ADMIN_ID];
  if (adminIds.includes(member.id)) return true;
  if (config.ALLOWED_ROLE_IDS && member.roles && member.roles.cache.some(r => config.ALLOWED_ROLE_IDS.includes(r.id))) return true;
  return false;
}

module.exports = (client) => {
  client.on('messageCreate', async (message) => {
    if (message.author.bot || !message.content.toLowerCase().startsWith(config.PREFIX || 'x')) return;

    const args = message.content.slice((config.PREFIX || 'x').length).trim().split(/ +/);
    const command = args.shift().toLowerCase();

    if (command === 'help') {
      if (!isGAAdmin(message.member)) {
        return message.reply('Bạn không có quyền xem bảng lệnh.');
      }

      const authorId = message.author.id;

      const mainEmbed = new EmbedBuilder()
        .setTitle('Danh sách lệnh')
        .setDescription('Chọn một mục bên dưới để xem hướng dẫn sử dụng.')
        .setColor(0xAEE7FF)
        .setFooter({ text: `Yêu cầu bởi ${message.member.displayName}` });

      const selectMenu = new StringSelectMenuBuilder()
        .setCustomId(`help_menu_${authorId}`)
        .setPlaceholder('Chọn danh mục lệnh')
        .addOptions([
          {
            label: '1. Quản trị',
            description: 'Xóa tin nhắn, mute, ban, unban, lọc từ khóa',
            value: 'help_mod'
          },
          {
            label: '2. Giveaway & Hoạt động',
            description: 'Tạo, kết thúc, reroll Giveaway và quản lý xact',
            value: 'help_ga'
          },
          {
            label: '3. Role & Phản hồi tự động',
            description: 'Lưu, cấp/gỡ role nhanh và Auto Response',
            value: 'help_role'
          },
          {
            label: '4. Tiện ích',
            description: 'Xem Avatar/Banner, treo Voice và AFK',
            value: 'help_profile'
          },
          {
            label: '5. Thống kê',
            description: 'Biến động thành viên và kiểm tra lịch sử trúng GA',
            value: 'help_stats'
          }
        ]);

      const row = new ActionRowBuilder().addComponents(selectMenu);
      return message.channel.send({ embeds: [mainEmbed], components: [row] });
    }
  });

  client.on('interactionCreate', async (interaction) => {
    if (!interaction.isStringSelectMenu()) return;
    if (!interaction.customId.startsWith('help_menu_')) return;

    try {
      const ownerId = interaction.customId.split('_')[2];
      if (interaction.user.id !== ownerId) {
        return interaction.reply({
          content: 'Chỉ người gọi lệnh mới có thể thao tác trên menu này.',
          ephemeral: true
        });
      }

      const selected = interaction.values[0];
      const embed = new EmbedBuilder().setColor(0xAEE7FF);

      if (selected === 'help_mod') {
        embed
          .setTitle('1. Quản trị')
          .setDescription(
            '• `xclear <1-500>` (hoặc Reply): Xóa tin nhắn hàng loạt.\n' +
            '• `xmute <@user> <thời_gian> [lý_do]`: Timeout thành viên.\n' +
            '• `xunmute <@user> [lý_do]`: Gỡ timeout.\n' +
            '• `xban <@user> [lý_do]`: Ban thành viên.\n' +
            '• `xunban <user_id> [lý_do]`: Gỡ ban theo ID.\n' +
            '• `xcam <từ>` / `xuncam <từ>` / `xlistcam`: Quản lý danh sách từ cấm.'
          );
      } else if (selected === 'help_ga') {
        embed
          .setTitle('2. Giveaway & Hoạt động')
          .setDescription(
            '• `xga [@Role] <số_người> <thời_gian> <số_lượng> <quà>`: Tạo Giveaway.\n' +
            '• `xend` (Reply tin GA): Kết thúc Giveaway sớm.\n' +
            '• `xfend` (Reply tin GA): Ép kết thúc GA bị kẹt.\n' +
            '• `xgarr` / `xreroll` (Reply tin GA): Chọn lại người trúng.\n' +
            '• `xact`: Xem danh sách Event & Giveaway đang mở.\n' +
            '• `xactev <nội_dung> <link>`: Thêm Event vào `xact`.\n' +
            '• `xactga <nội_dung> <link>`: Thêm Giveaway vào `xact`.\n' +
            '• `xactxoa <nội_dung>`: Xóa mục khỏi `xact`.'
          );
      } else if (selected === 'help_role') {
        embed
          .setTitle('3. Role & Phản hồi tự động')
          .setDescription(
            '• `xluu <@&role> <từ_khóa>`: Lưu lối tắt role.\n' +
            '• `xadd <@user> <từ_khóa>` / `xxoa <@user> <từ_khóa>`: Cấp / gỡ role nhanh.\n' +
            '• `xlistrole` / `xdelrole <từ_khóa>`: Xem / xóa lối tắt role.\n' +
            '• `xres <từ_khóa> _ <nội_dung>`: Thêm Auto Response.\n' +
            '• `xdelres <từ_khóa>` / `xlistres`: Xóa / xem danh sách Auto Response.'
          );
      } else if (selected === 'help_profile') {
        embed
          .setTitle('4. Tiện ích')
          .setDescription(
            '• `xavt` hoặc `xcheck [@user]`: Xem Avatar & Banner (Server / Global).\n' +
            '• `xjoin` / `xjoinv` / `xout`: Vào / rời kênh thoại.\n' +
            '• `xafk [lý_do]`: Bật trạng thái AFK.'
          );
      } else if (selected === 'help_stats') {
        embed
          .setTitle('5. Thống kê')
          .setDescription(
            '• `xstats [1|3|7|30]`: Xem biến động thành viên.\n' +
            '• `xclaim <@user>`: Kiểm tra lịch sử trúng Giveaway trong 24h.'
          );
      }

      await interaction.update({ embeds: [embed] });
    } catch (err) {
      console.error(err);
    }
  });
};
