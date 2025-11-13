import { defineStore } from 'pinia'

export const useKnowledgeStore = defineStore('knowledge', {
  state: () => ({
    activeknowledgeList: null,
    activeknowledgeListItem: null,
    isFlod: false,
    pageNum: null
  }),
  actions: {
    setActiveknowledgeList(data) {
      this.activeknowledgeList = data
    },
    setActiveknowledgeListItem(data) {
      this.activeknowledgeListItem = data
    },
    setIsFlod(data) {
      this.isFlod = data
    },
    setPageNum(data) {
      this.pageNum = data
    }
  }
})