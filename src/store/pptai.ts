import { defineStore } from 'pinia'

export interface PptaiState {
    aiFill: boolean,
    aiFillVal: String,
    aiId: String
}

export const usePptaiStore = defineStore('pptai', {
  state: (): PptaiState => ({
    aiFill : false, // 是否进入放映状态
    aiFillVal: '',
    aiId: ''
  }),

  actions: {
    setAiFill(aiFill: boolean) {
      this.aiFill = aiFill;

    },
    setAiId(aiId: String) {
      this.aiId = aiId;

    },
    setAiFillVal(aiFillVal: String) {
        this.aiFillVal = aiFillVal;
      }
    
  },
})