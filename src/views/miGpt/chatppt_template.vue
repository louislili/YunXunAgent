<template>
  <div class="chat">
    <div class="chat-content">
      <div class="chat-content-left">
        <div class="chat-content-left-tit">模板列表</div>
        <ChatpptTemplateList :itemClick="templateItemClick" :currentTemplateId="currentTemplateId" />
      </div>
      <div class="chat-content-right">
        <div class="chat-content-right-box">
          <!-- <div class="pdf-img">
            <img src="data:image/png;base64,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" />
            <div>已选模板：{{pptName}}</div>
          </div> -->
          <div class="chattmplwindown-topbox" v-if="pptName">
            {{ pptName }}
          </div>
          <ChatTmplWindow :isppt="true" :currentTemplateId="currentTemplateId" :recordsLengthChange="recordsLengthChange" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
const router = useRouter()
const route = useRoute()

import ChatTmplWindow from './components/ChatpptTemplateWindow.vue'
import ChatpptTemplateList from './components/ChatpptTemplateList.vue'

// 当前选中的模板id
const currentTemplateId = ref(-1)
const pptName = ref('')

const recordsLength = ref(0)
const recordsLengthChange = (len) => {
  if (!len) {
    len = 0
  }
  recordsLength.value = len
  console.log('recordsLength.value', recordsLength.value)
}

const templateItemClick = (item) => {
  // console.log('templateItemClick', item)
  router.push(`/chatpptTemplate?id=${item.id}&name=${item.name}`)

  currentTemplateId.value = item.id
  pptName.value = item.name
}

onMounted(() => {
  console.log('onMounted route.query', route.query)
  const queryParams = route.query
  currentTemplateId.value = Number(queryParams.id)
  pptName.value = queryParams.name
})

const toBack = () => {
  router.back()
}
</script>

<style scoped lang="less">
.chat {
  width: 100%;
  height: 100%;
  .chat-header {
    width: 100%;
    height: 96px;
    border-radius: 0px 0px 0px 0px;
    padding: 24px;
    font-weight: 400;
    line-height: 30px;
    font-size: 20px;
    color: #272b33;
    display: flex;
    align-items: center;

    .page-back {
      width: 70px;
      margin: 0 16px;
      font-weight: 400;
      font-size: 16px;
      cursor: pointer;
      color: #021f51;
    }
    .introduce {
      font-weight: 400;
      font-size: 12px;
      color: #abb7cc;
      line-height: 14px;
    }
    .cue-word {
      display: flex;
      align-items: center; /* 垂直居中 */
      justify-content: center; /* 水平居中 */
      width: 330px;
      margin-left: auto;
      .word {
        display: flex;
        align-items: center; /* 垂直居中 */
        justify-content: center; /* 水平居中 */
        background: #24b253;
        border-radius: 20px;
        border: 1px solid #24b253;
        font-weight: 400;
        font-size: 12px;
        color: #ffffff;
        padding: 2px 14px;
        margin-right: 16px;
        right: 0;
      }
      .word-svg {
        margin-right: 5px;
      }
    }
  }
  .chat-content {
    width: 100%;
    display: flex;
    height: 90vh;
    .chat-content-left {
      width: 21%;
      height: calc(100vh - 60px);
      background: #e9ebf7;
      // padding: 24px 0 24px 24px;
      overflow-y: scroll;
      border-radius: 8px 8px 8px 8px;
      .chat-content-left-tit {
        font-weight: bold;
        font-size: 24px;
        color: #272b33;
        margin: 24px 0 29px 24px;
      }
      .chat-search-input {
        margin-top: 24px;
      }
      .chat-dialogue-history {
        .chat-dialogue-item {
          display: flex;
          align-items: flex-start;
          justify-items: center;
          font-weight: 400;
          font-size: 14px;
          color: #272b33;
          margin-bottom: 20px;
          line-height: 20px;

          cursor: pointer;
          img {
            width: 20px;
            margin-right: 5px;
          }
        }
      }
    }
    .chat-content-right {
      flex: 1;
      overflow: hidden;

      .chat-content-right-box {
        margin: 0 auto;
        width: 992px;
        height: 100%;
        .chattmplwindown-topbox {
          box-sizing: border-box;
          padding: 20px 20px 20px 40px;
          background-color: var(--el-fill-color-blank);
          border: 1px solid var(--el-border-color-light);
          border-radius: 4px;
          box-shadow: 0 0 12px #0000000d;
          margin-top: 20px;
          font-size: 16px;
        }
      }
    }
  }
}
.pdf-img {
  width: 420px;
  border-radius: 10px;
  overflow: hidden;
  margin-top: 200px;
  margin: 10vh auto 0;
  img {
    width: 420px;
  }
  div {
    width: 420px;
    height: 48px;
    text-align: center;
    line-height: 48px;
    background: #fff;
    color: #a8b0bc;
  }
}
</style>
<style lang="less">
.dialogue-input {
  .el-input__wrapper {
    box-shadow: none;
  }
  .el-input__wrapper.is-focus {
    box-shadow: none !important;
  }
  .el-input__wrapper:hover {
    box-shadow: none !important;
  }
}
</style>
