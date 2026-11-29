module.exports = class Functions {
    constructor(client) { this.client = client; }

    randomNumber (min, max) {
        return Math.floor(Math.random() * (max - min + 1) + min);
    }

    sleep (ms) {
        return new Promise(resolve => { setTimeout(resolve, ms); });
    }

    numberWithSpaces (x) {
        return x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    }

    capitalize (string) {
        return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase();
    }

    createPipedString (str, length, symbol) {
        return symbol + str + " ".repeat(Math.max(0, length - str.length - 2)) + symbol;
    }

    getNumberPacket (data, packetNumber) {
        const list = data.slice();
        const data_list = [];
        let perdList = [];
        const numberPerPage = packetNumber;
        const packet = Math.floor(data.length / numberPerPage);

        for (let x = 0; x < packet; x++) {
            for (let i = 0; i < numberPerPage; i++) {
                perdList.push(list.shift());
            }
            data_list.push(perdList);
            perdList = [];
        }

        perdList = [];
        for (const row of list) {
            perdList.push(row);
        }
        data_list.push(perdList);

        for (let j = 0; j < data_list.length; j++) {
            if (data_list[j].length === 0) {
                data_list.splice(j, 1);
            }
        }
        return data_list;
    }
}
