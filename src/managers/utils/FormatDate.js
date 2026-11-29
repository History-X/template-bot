module.exports = function formatDate(date = new Date()) {
    const pad = value => String(value).padStart(2, '0');
    const day = [pad(date.getDate()), pad(date.getMonth() + 1), date.getFullYear()].join('-');
    const time = [pad(date.getHours()), pad(date.getMinutes()), pad(date.getSeconds())].join(':');
    return day + ' ' + time;
};
