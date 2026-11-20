import ViewModel from './ViewModel.js'

export default class Crafter extends ViewModel {
    constructor(nickname, inventory = []) {
        super();

        this.nickname = nickname;
        this.inventory = inventory;
    }
}