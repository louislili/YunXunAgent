<template>
  <div class="chat">
    <RightHeader class="right-header-container" :rightNav="rightNav">
      <template #rightnav></template>
    </RightHeader>
    <div class="chat-content">
      <div class="chat-content-left" :style="{ width: isFlod ? '0' : '260px', padding: isFlod ? '0px' : '16px' }">
        <div style="font-size: 20px; color: #97a1a5; line-height: 28px; margin-bottom: 9px">对话</div>
        <chatHistory :dialogueList="dialogueList" :getHistory="getHistory" :hasMore="hasMore" :activeTemplateId="chatListId" />
      </div>
      <div class="fold" @click="foldClick" :style="{ left: isFlod ? '10px' : '270px' }">
        <img :src="isFlod ? IconRight : IconLeft" alt="" />
      </div>
      <div class="chat-content-right" :style="{ width: isFlod ? '100%' : 'calc(100% - 260px)' }">
        <div class="chat-content-right-box">
          <chatwindow
            :parentProp="dataFromParent"
            :questionList="questionList"
            :sendAgent="getAgent"
            :reloadAgent="reloadAgent"
            :deletechatDetails="deletechatDetails"
            :updateLikeStatus="updateLikeStatus"
            :agentText="agentText"
            :agentTips="agentTips"
            :agentStatusRunning="agentStatusRunning"
            :typing="typing"
            :changeTyping="changeTyping"
            :messageJson="messageJson"
          />
        </div>
        <div class="search-input">
          <searchInput @send="getAgent" @sendStop="stopFetchEventSource()" :inputDisabled="agentStatusRunning" />
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { uniqBy } from 'lodash'
import { ref, onMounted, watch, nextTick, computed, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import chatwindow from './components/chatwindow.vue'
import request from '@/utils/request'

import { fetchEventSource } from '@microsoft/fetch-event-source'
import chatHistory from '@/views/components/newCom/chatHistory.vue'
import searchInput from '@/views/components/newCom/searchInput.vue'
import RightHeader from '@/layouts/RightHeader.vue'
import { isValidJSON, isArray } from '@/utils/util'
import { useUserStore } from '@/store/user'

import IconLeft from '@/assets/images/home/icon-left.png'
import IconRight from '@/assets/images/home/icon-right.png'
const isFlod = ref(false)
const foldClick = () => {
  isFlod.value = !isFlod.value
}

const rightNav = ref([
  { name: '多端部署', path: '/multiDeploy' },
  { name: '账号管理', path: '/systemsettings' },
])

// 路由相关
const router = useRouter()
const route = useRoute()

// 变量声明
const chatListId = ref()
const dataFromParent = ref([])
const dialogueList = ref([])
const agentText = ref('')
const typing = ref(true)
const messageJson = ref([])

const pageNum = ref(1)
const pageSize = ref(15)
const hasMore = ref(true)

const Title = ref('')
const getHistory = async (p, searchTitle) => {
  if (searchTitle || searchTitle === '') {
    Title.value = searchTitle
  }
  if (p === 1) {
    pageNum.value = 1
    hasMore.value = true
    dialogueList.value = []
  }
  if (!hasMore.value) {
    return
  }
  const response = await request.get(`/knowledge/chat_history/list?pageNum=${pageNum.value}&pageSize=${pageSize.value}&title=${Title.value}`)

  if (response.code === 200) {
    typing.value = false
    const newRows = response.rows
    const currentData = dialogueList.value
    const combinedData = uniqBy([...currentData, ...newRows], 'id') // 去重

    dialogueList.value = combinedData
    if (response.total === dialogueList.value.length) {
      hasMore.value = false
    }
    else {
      pageNum.value += 1
    }
  }
}
getHistory()
const getChatDetailsList = async (chatListId) => {
  questionList.value = []
  const data = {
    sessionListId: chatListId,
  }
  const response = await request.post(`/knowledge/chat_details/list`, data)
  if (response.code === 200) {
    dataFromParent.value = []
    agentText.value = ''
    if (response.data && response.data.length > 0) {
      response.data.map((item) => {
        if (item.ref) {
          item.ref = JSON.parse(item.ref)
        }
      })
    }
    dataFromParent.value = response.data.reverse()
  }
  else {
    console.log(`操作失败: ${response.message || '未知错误'}`)
  }
}

// 猜你想问
const questionList = ref([])
const chatDetailsSessionListId = ref(null)
const chatDetailsDataId = ref(null)
const chatDetailsResponseChatItemId = ref(null)

const addchatDetails = async (option) => {
  const response = await request.post(`/knowledge/chat_details`, option)
  if (response.code === 200) {
    chatDetailsId.value = response.data.id // 当前对话详情的id
    chatDetailsSessionListId.value = response.data.sessionListId // 对话id，也就是gpt的chatId
    chatDetailsDataId.value = response.data.dataId // gpt对话记录id
    if (option.type === 'user') {
      chatDetailsResponseChatItemId.value = response.data.responseChatItemId // gpt响应消息的dataId--只有user才有，ai你要用这个id去保存
    }
    dataFromParent.value[dataFromParent.value.length - 1].id = response.data.id // 手动添加id值
    dataFromParent.value[dataFromParent.value.length - 1].likeStatus = 0 // 初始化点赞状态
  }
  else {
    console.log(`操作失败: ${response.message || '未知错误'}`)
  }
}

const getQuestionGuide = () => {
  const messages = []
  dataFromParent.value.forEach((item) => {
    messages.push({
      role: item.type,
      content: item.content,
    })
  })

  const data = {
    messages: messages,
  }
  request.post(`/fastgpt_chat/createQuestionGuide`, data).then((res) => {
    if (res.code === 200) {
      questionList.value = res.data
    }
  })
}
/**
 * 保存模型侧对话内容
 */
const saveAssistChatDetails = (_agentText, _messageJson) => {
  try {
    addchatDetails({
      content: _agentText.value,
      type: 'assistant',
      isNew: 0,
      sessionListId: chatListId.value, // 对话id
      ref: JSON.stringify(_messageJson.value),
      chatType: 1,
      gptDataId: chatDetailsResponseChatItemId.value, // gpt对话记录id,当角色为user的时候可为空
    })
  }
  catch (error) {
    console.error('Error in addchatDetails:', error)
  }
}
const deletechatDetails = async (id) => {
  dataFromParent.value.splice(-1, 1) // 移除最后一条生成的数据
  const data = {
    id: id,
  }
  await request.delete(`/knowledge/chat_details/deleteById`, { data }).then((res) => {
    if (res.code === 200) {
    }
  })
}

// 新增对话-获取对话唯一标识
const addchatList = async (option) => {
  const response = await request.post(`/knowledge/chat_history`, option)
  if (response.code === 200) {
    chatListId.value = response.data.id
    await getAgent(decodeURIComponent(route.query.msg))
    getHistory(1)
  }
  else {
    console.log(`操作失败: ${response.message || '未知错误'}`)
  }
}
const changeTyping = (val) => {
  typing.value = val
}

const agentTips = ref('') // AI提示
const agentStatusRunning = ref(false) // AI模型是否正在运行

const ctrl = ref(null)
const getAgent = async (question) => {
  agentStatusRunning.value = true
  agentText.value = ''
  messageJson.value = []
  questionList.value = []
  const datas = dataFromParent.value
  dataFromParent.value = datas.concat({
    headImg: 'images/home/headportrait.png',
    name: '我',
    time: '09：12 AM',
    content: question,
    chatType: 0,
    type: 'user',
    id: '',
  })
  await addchatDetails({
    content: question,
    type: 'user',
    isNew: 0,
    sessionListId: chatListId.value, // 对话id
    chatType: 1,
  })
  removeQueryParams()
  typing.value = true
  const data = dataFromParent.value

  dataFromParent.value = data.concat({
    headImg: 'images/home/aiimage.png',
    name: 'AI说明书',
    time: '09：12 AM',
    content: '',
    chatType: 0,
    type: 'assistant',
    id: chatDetailsId.value,
  })
  const chatData = {
    chatId: chatListId.value,
    responseChatItemId: chatDetailsResponseChatItemId.value, // 响应消息的dataId
    messages: [
      {
        role: 'user',
        content: question,
        dataId: chatDetailsDataId.value, // 对话记录id
      },
    ],
  }
  ctrl.value = new AbortController()
  // 回答
  fetchEventSource(import.meta.env.VITE_API_URL + '/fastgpt_chat/chat', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${useUserStore().token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(chatData),
    signal: ctrl.value.signal,
    openWhenHidden: true,
    onmessage(msg) {
      /**
       * 处理SSE data数据，注意： 如果这里解析异常，可能导致模型侧的聊天记录(chat_details)未保存到后端
       */
      if (msg.data) {
        // console.log('msg.data', msg.data)
        if (isValidJSON(msg.data)) {
          const answerObj = JSON.parse(msg.data)
          if (answerObj.status && answerObj.status === 'running') {
            // agentTips.value = '正在思考中...'
            agentTips.value = answerObj.name
          }
          else {
            agentTips.value = ''
          }

          if (isArray(answerObj)) {
            // 智能联网
            const answerArray = answerObj
            answerArray.forEach((mod) => {
              if (mod.moduleName && mod.moduleName === '智能联网' && mod?.pluginOutput?.resp) {
                const respStr = mod?.pluginOutput?.resp
                const respObj = JSON.parse(respStr)
                if (respObj.choices) {
                  respObj.choices.forEach((choice) => {
                    if (choice.message && choice.message.tool_calls) {
                      choice.message.tool_calls.forEach((call) => {
                        if ('search_result' === call.type) {
                          messageJson.value = call.search_result
                        }
                      })
                    }
                  })
                } // respObj.choices FI
              }
            })
          }
          else {
            // GPT answer
            if (answerObj.choices) {
              answerObj.choices.forEach((each) => {
                const contentValue = each.delta.content
                if (contentValue) {
                  agentText.value += contentValue
                  // agentText.value += contentValue.replace(/\\n/g, '<br>')
                  dataFromParent.value[dataFromParent.value.length - 1].content = agentText.value
                  dataFromParent.value[dataFromParent.value.length - 1].messageJson = messageJson.value
                }
              })
            }
          }
        }

        const scoreRegex = /"score":\[(\{.*?\})\]/s
        const tempmatch = msg.data.match(scoreRegex)
        // console.log(tempmatch, 'tempmatch')
        if (tempmatch) {
          const scoreRegexReplact = /"score":\[\s*\{\s*[^}]*\}\s*(,\s*\{\s*[^}]*\}\s*)*\]/g

          // 领域知识理解
          const filterdata = msg.data.replace(scoreRegexReplact, '"score":[]')
          const webRegex = /"quoteList":(\[\{.*?\}\])/s
          const matchWeb = filterdata.match(webRegex)

          const webValue = matchWeb[1]

          const fixedJsonString = webValue.replace(/(\|\n\|)/g, '<br>')

          // JS把字符串转成json对象
          messageJson.value = JSON.parse(fixedJsonString)
        }
      }
    },

    onclose() {
      agentStatusRunning.value = false
      console.log('SSE接收信息 断开') // 监听后端断开，前端主动断开
      typing.value = false
      // agentText.value = agentText.value.replace(/\n/g, '<br>')
      agentText.value = agentText.value.replace(/<br>/g, '\n')

      dataFromParent.value[dataFromParent.value.length - 1].content = agentText.value
      dataFromParent.value[dataFromParent.value.length - 1].messageJson = messageJson.value

      ctrl.value.abort()
      saveAssistChatDetails(agentText, messageJson)
      getQuestionGuide() // 猜你想问
    },

    onerror(err) {
      agentStatusRunning.value = false
      console.log('SSE接收信息 异常' + err)
      typing.value = false
      throw err // 必须throw才能停止
    },
  })
}

// 停止 fetchEventSource 请求
const stopFetchEventSource = () => {
  if (agentText.value.length <= 0) {
    agentTips.value = ''
    agentText.value = '已停止内容生成'
    dataFromParent.value[dataFromParent.value.length - 1].content = agentText.value
  }
  agentStatusRunning.value = false
  ctrl.value.abort()
  saveAssistChatDetails(agentText, messageJson)
  getQuestionGuide() // 猜你想问
}

// 重新生成
const chatDetailsId = ref(null) // 当前对话详情的id
const reloadAgent = async (itemVal, question) => {
  await deletechatDetails(itemVal.id) // 删除回答内容
  if (itemVal.gptDataId) {
    chatDetailsResponseChatItemId.value = itemVal.gptDataId
  }
  chatDetailsId.value = itemVal.id

  agentStatusRunning.value = true
  agentText.value = ''
  messageJson.value = []
  questionList.value = []
  removeQueryParams()
  typing.value = true
  const data = dataFromParent.value
  dataFromParent.value = data.concat({
    headImg: 'images/home/aiimage.png',
    name: 'AI说明书',
    time: '09：12 AM',
    content: '',
    chatType: 0,
    type: 'assistant',
    id: chatDetailsId.value,
  })
  const chatData = {
    chatId: chatListId.value,
    responseChatItemId: chatDetailsResponseChatItemId.value, // 响应消息的dataId
    messages: [
      {
        role: 'user',
        content: question,
        dataId: chatDetailsDataId.value, // 对话记录id---历史记录时不用传
      },
    ],
  }
  ctrl.value = new AbortController()
  // 回答
  fetchEventSource(import.meta.env.VITE_API_URL + '/fastgpt_chat/chat', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${useUserStore().token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(chatData),
    signal: ctrl.value.signal,
    openWhenHidden: true,
    onmessage(msg) {
      /**
       * 处理SSE data数据，注意： 如果这里解析异常，可能导致模型侧的聊天记录(chat_details)未保存到后端
       */
      if (msg.data) {
        // console.log('msg.data', msg.data)
        if (isValidJSON(msg.data)) {
          const answerObj = JSON.parse(msg.data)
          if (answerObj.status && answerObj.status === 'running') {
            // agentTips.value = '正在思考中...'
            agentTips.value = answerObj.name
          }
          else {
            agentTips.value = ''
          }

          if (isArray(answerObj)) {
            // 智能联网
            const answerArray = answerObj
            answerArray.forEach((mod) => {
              if (mod.moduleName && mod.moduleName === '智能联网' && mod?.pluginOutput?.resp) {
                const respStr = mod?.pluginOutput?.resp
                const respObj = JSON.parse(respStr)
                if (respObj.choices) {
                  respObj.choices.forEach((choice) => {
                    if (choice.message && choice.message.tool_calls) {
                      choice.message.tool_calls.forEach((call) => {
                        if ('search_result' === call.type) {
                          messageJson.value = call.search_result
                        }
                      })
                    }
                  })
                } // respObj.choices FI
              }
            })
          }
          else {
            // GPT answer
            if (answerObj.choices) {
              answerObj.choices.forEach((each) => {
                const contentValue = each.delta.content
                if (contentValue) {
                  agentText.value += contentValue
                  // agentText.value += contentValue.replace(/\\n/g, '<br>')
                  dataFromParent.value[dataFromParent.value.length - 1].content = agentText.value
                  dataFromParent.value[dataFromParent.value.length - 1].messageJson = messageJson.value
                }
              })
            }
          }
        }

        const scoreRegex = /"score":\[(\{.*?\})\]/s
        const tempmatch = msg.data.match(scoreRegex)
        // console.log(tempmatch, 'tempmatch')
        if (tempmatch) {
          const scoreRegexReplact = /"score":\[\s*\{\s*[^}]*\}\s*(,\s*\{\s*[^}]*\}\s*)*\]/g

          // 领域知识理解
          const filterdata = msg.data.replace(scoreRegexReplact, '"score":[]')
          const webRegex = /"quoteList":(\[\{.*?\}\])/s
          const matchWeb = filterdata.match(webRegex)

          const webValue = matchWeb[1]

          const fixedJsonString = webValue.replace(/(\|\n\|)/g, '<br>')

          // JS把字符串转成json对象
          messageJson.value = JSON.parse(fixedJsonString)
        }
      }
    },

    onclose() {
      agentStatusRunning.value = false
      console.log('SSE接收信息 断开') // 监听后端断开，前端主动断开
      typing.value = false
      // agentText.value = agentText.value.replace(/\n/g, '<br>')
      agentText.value = agentText.value.replace(/<br>/g, '\n')

      dataFromParent.value[dataFromParent.value.length - 1].content = agentText.value
      dataFromParent.value[dataFromParent.value.length - 1].messageJson = messageJson.value

      ctrl.value.abort()
      saveAssistChatDetails(agentText, messageJson)
      getQuestionGuide() // 猜你想问
    },

    onerror(err) {
      agentStatusRunning.value = false
      console.log('SSE接收信息 异常' + err)
      typing.value = false
      throw err // 必须throw才能停止
    },
  })
}

const updateLikeStatus = (index, likeStatus) => {
  dataFromParent.value[index].likeStatus = likeStatus
}

const removeQueryParams = () => {
  router.replace({ query: {} }).catch((err) => {
    console.error('Failed to remove query parameters:', err)
  })
}

// 生命周期钩子
onMounted(() => {
  if (route.query.msg) {
    addchatList({
      title: decodeURIComponent(route.query.msg),
      chatType: '1',
    })
  }
  else {
    if (route.query.chatid) {
      chatListId.value = route.query.chatid
      getChatDetailsList(route.query.chatid)
    }
    else {
      router.push({ path: '/' })
    }
  }
})
watch(
  () => router.currentRoute.value,
  (newValue) => {
    if (newValue.query.chatid) {
      chatListId.value = route.query.chatid
      getChatDetailsList(route.query.chatid)
    }
  },
  { immediate: true }
)
</script>

<style scoped lang="less">
.chat {
  width: 100%;
  height: 100%;
  overflow-x: hidden;
  position: relative;
  .right-header-container {
    z-index: 500;
    position: absolute;
    right: 29px;
    top: 32px;
  }

  .chat-content {
    width: 100%;
    height: 100%;
    display: flex;
    position: relative;

    .chat-content-left {
      overflow-y: scroll;
      box-shadow: inset -1px 0px 0px 0px rgba(0, 0, 0, 0.1);
      padding: 16px;
      box-sizing: border-box;
      // transition: width 0.4s;
      white-space: nowrap;

      .chat-content-left-tit {
        font-weight: bold;
        font-size: 24px;
        color: #272b33;
        margin-bottom: 29px;
      }

      .chat-search-input {
        margin-top: 24px;
      }

      .chat-dialogue-history {
        .chat-dialogue-item {
          display: flex;
          align-items: center;
          justify-items: center;
          font-weight: 400;
          font-size: 14px;
          color: #272b33;
          line-height: 50px;
          cursor: pointer;

          img {
            width: 20px;
            margin-right: 5px;
          }
        }
      }
    }
    .fold {
      position: absolute;
      top: 48%;
      // right: -22px;
      z-index: 1000;
      cursor: pointer;
      img {
        width: 16px;
        height: 30px;
        margin-left: 4px;
      }
    }

    .chat-content-right {
      overflow-x: scroll;
      overflow-y: hidden;
      position: relative;
      display: flex;
      flex-direction: column;
      height: 100%;

      .chat-content-right-box {
        margin: 0 auto;
        padding-top: 97px;
        width: 864px;
        flex: 1 1 0%;
        height: 100%;
        overflow-y: scroll;

        .chat-content-right-title {
          display: flex;
          align-items: center;
          color: #2c2c36;
          font-size: 21px;
          font-weight: bold;
          letter-spacing: 1px;
          img {
            width: 27px;
            height: 22px;
            margin-right: 11px;
          }
          .text1 {
            color: #6624bc;
          }
          .text2 {
            background: linear-gradient(136deg, #6624bc 0%, #6b30d6 51%, #ff4827 100%); /* 应用渐变色背景 */
            -webkit-background-clip: text; /* 使背景色仅应用于文字 */
            background-clip: text;
            -webkit-text-fill-color: transparent; /* 使文字颜色透明，以便看到背景色 */
            text-fill-color: transparent;
            display: inline-block; /* 使元素内联显示 */
          }
        }
        .text3 {
          font-size: 14px;
          color: #2c2c36;
          line-height: 20px;
        }
      }
      .search-input {
        width: 872px;
        margin: 20px auto 32px;
      }
    }
  }
}
</style>
