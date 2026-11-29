const formatDate = require('../utils/FormatDate');
const colors = require('../utils/Colors');

module.exports = class SlashLogger {
    slashCommand = (inter) => {
        const timestamp = '[' + formatDate() + ']:';
        console.log(colors.frame('--------------------------------') + '\n' + colors.muted(timestamp) + '\n' +
            '    ' + colors.label('User : ') + colors.text(inter.user.displayName) + '\n' +
            '        ' + colors.muted('ID : ' + inter.user.id) + '\n' +
            '    ' + colors.label('Guild : ') + colors.text(inter.guild.name) + '\n' +
            '        ' + colors.muted('ID : ' + inter.guild.id) + '\n' +
            '    ' + colors.label('Channel : ') + colors.text(inter.channel.name) + '\n' +
            '        ' + colors.muted('ID : ' + inter.channel.id) + '\n' +
            '        ' + colors.accent('Cmd => ' + inter.commandName) + '\n');
    }
}
