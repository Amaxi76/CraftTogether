// @ts-check

import ViewModel from './ViewModel.js'

export default class Crafter extends ViewModel {
    /**
     * @param {object} model
     * @param {Number} model.id 
     * @param {String} model.nickname
     */
    constructor({id,nickname}) {
        super({id});

        this.nickname = nickname;
    }
}