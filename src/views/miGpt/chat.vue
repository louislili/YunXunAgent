<template>
  <div class="chat">
    <!-- <div class="chat-header">
      <div class="page-back" @click="toBack">
        <el-icon><ArrowLeft /></el-icon>返回
      </div>
      <div>
        <div>MI GPT</div>
        <div class="introduce">
          支持选择模版继续生成新的内容，支持导入新模版
        </div>
      </div>
      <div class="cue-word">
        <div class="word">
          <el-icon class="word-svg" :size="12" color="#ffffff">
            <Select />
          </el-icon>
          已连接 业务数据库
        </div>
        <div class="word">
          <el-icon class="word-svg" :size="12" color="#ffffff">
            <Select />
          </el-icon>
          已连接 业务知识库
        </div>
      </div>
    </div> -->
    <div class="chat-content">
      <div class="chat-content-left">
        <div class="chat-content-left-tit">历史对话</div>
        <!-- <el-input class="chat-search-input" placeholder="输入历史对话关键词" :suffix-icon="Search"></el-input> -->

        <chatHistory :dialogueList="dialogueList" :chatListId2="chatListId2" :getHistory="getHistory" :hasMore="hasMore" />
      </div>
      <div class="chat-content-right">
        <!-- <div class="chat-header">
          <div class="page-back" @click="toBack">
            <el-icon><ArrowLeft /></el-icon> 返回
          </div>
        </div> -->
        <div class="chat-content-right-box">
          <chatwindow
            :parentProp="dataFromParent"
            :sendAgent="getAgent"
            :upchatList="upchatList"
            :toChatList="toChatList"
            :agentText="agentText"
            :agentTips="agentTips"
            :agentStatusRunning="agentStatusRunning"
            :typing="typing"
            :changeTyping="changeTyping"
            :messageJson="messageJson"
          />
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref, onMounted, watch, nextTick, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Search, ArrowLeft } from '@element-plus/icons-vue'
import chatwindow from './components/chatwindow.vue'
import request from '@/utils/request'

import { fetchEventSource } from '@microsoft/fetch-event-source'
import chatHistory from '../components/chatHistory.vue'
import { isValidJSON, isArray } from '@/utils/util'
import { useUserStore } from '@/store/user'

// 路由相关
const router = useRouter()
const route = useRoute()

// 变量声明
const chatListId = ref()
const propertyName = ref()
const dataFromParent = ref([])
const toChatListData = ref([])
const dialogueList = ref([])
const agentText = ref('')
const typing = ref(true)
const messageJson = ref([])
const newMessage = ref('')

const pageNum = ref(1)
const pageSize = ref(15)
const hasMore = ref(true)
// fastgpt回答结束的标志
const fastgpt_done = '[DONE]'

const chatListId2 = (item) => {
  chatListId.value = item.id
  getChatDetailsList(chatListId.value)
}

const getHistory = async (p) => {
  if (p == 1) {
    pageNum.value = 1
    hasMore.value = true
    dialogueList.value = []
  }
  if (!hasMore.value) {
    return
  }
  const response = await request.get(`/system/chat_list/list?pageNum=${pageNum.value}&pageSize=${pageSize.value}`)

  if (response.code === 200) {
    typing.value = false
    const data = dialogueList.value
    const page = pageNum.value
    dialogueList.value = data.concat(response.rows)
    if (response.total === dialogueList.value.length) {
      hasMore.value = false
    }
    else {
      pageNum.value = page + 1
    }
  }
}
getHistory()
const getChatDetailsList = async (chatListId) => {
  const response = await request.get(`/system/chat_details/list?sessionListId=${chatListId}&pageNum=1&pageSize=12`)
  if (response.code === 200) {
    console.log('操作成功')
    dataFromParent.value = []
    agentText.value = ''
    if (response.data && response.data.length > 0) {
      response.data.map((item) => {
        if (item.ref) {
          item.ref = JSON.parse(item.ref)
        }
      })
    }
    dataFromParent.value = response.data
  }
  else {
    console.log(`操作失败: ${response.message || '未知错误'}`)
  }
}

const addchatDetails = async (option) => {
  const response = await request.post(`/system/chat_details`, option)
  if (response.code === 200) {
    console.log('操作成功')
  }
  else {
    console.log(`操作失败: ${response.message || '未知错误'}`)
  }
}

/**
 * 保存模型侧对话内容
 */
const saveAssistChatDetails = (_agentText, _messageJson) => {
  try {
    console.log('agentText', _agentText.value)
    addchatDetails({
      content: _agentText.value,
      type: 'assistant',
      isNew: 0,
      sessionListId: chatListId.value,
      ref: JSON.stringify(_messageJson.value),
      chatType: 1,
    })
  }
  catch (error) {
    console.error('Error in addchatDetails:', error)
  }
}

const addchatList = async (option) => {
  const response = await request.post(`/system/chat_list`, option)
  if (response.code === 200) {
    chatListId.value = response.data.id
    getAgent(decodeURIComponent(route.query.msg))
    getHistory()
  }
  else {
    console.log(`操作失败: ${response.message || '未知错误'}`)
  }
}
function displayChunk(chunk) {
  // 将新数据添加到页面的div中
}
const changeTyping = (val) => {
  typing.value = val
}

const agentTips = ref('')
const agentStatusRunning = ref(false)


const getAgent = async (question) => {
  agentStatusRunning.value = true

  //  历史问答记录
  const history = []
  if (dataFromParent.value.length > 0) {
    dataFromParent.value.forEach((item, index) => {
      if (item.type == 'user') {
        history.push({
          human_message: item.content,
        })
      }
      else {
        history.push({
          ai_message: item.content,
        })
      }
    })
  }

  const datas = dataFromParent.value
  agentText.value = ''
  messageJson.value = []
  dataFromParent.value = datas.concat({
    headImg: 'images/home/headportrait.png',
    name: '我',
    time: '09：12 AM',
    content: question,
    chatType: 0,
    type: 'user',
  })
  console.log(dataFromParent.value, '---dataFromParent.value----')
  addchatDetails({
    content: question,
    type: 'user',
    isNew: 0,
    sessionListId: chatListId.value,
    chatType: 1,
  })
  removeQueryParams()
  typing.value = true
  const ctrl = new AbortController()
  const data = dataFromParent.value

  dataFromParent.value = data.concat({
    headImg: 'images/home/aiimage.png',
    name: 'AI说明书',
    time: '09：12 AM',
    content: '',
    chatType: 0,
    type: 'assistant',
  })
  // 回答
  fetchEventSource(
    import.meta.env.VITE_API_URL +
      // '/llm_chat/stream_chat_with_glm?question=' +  //
      // '/kb_chat/kb_chat_stream_zhipu?question=' +
      '/fastgpt_chat/stream_chat_workflow?question=' +
      question +
      '&chat_id=' + chatListId.value +
      '&web_search=true',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${useUserStore().token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(history),
      signal: ctrl.signal,
      openWhenHidden: true,
      onmessage(msg) {
        if (msg.event) {
          // TODO 暂不处理SSE event数据
        }

        /**
         * 处理SSE data数据，注意： 如果这里解析异常，可能导致模型侧的聊天记录(chat_details)未保存到后端
         */
        if (msg.data) {
          // console.log('msg.data', msg.data)
          if (isValidJSON(msg.data)) {
            const answerObj = JSON.parse(msg.data)
            console.log(answerObj, 'answerObj')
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
              answerArray.forEach(mod => {
                if (mod.moduleName && mod.moduleName === '智能联网' && mod?.pluginOutput?.resp) {
                  const respStr = mod?.pluginOutput?.resp
                  const respObj = JSON.parse(respStr)
                  console.log('mod.pluginOutput', respObj)
                  if (respObj.choices) {
                    respObj.choices.forEach(choice => {
                      if (choice.message && choice.message.tool_calls) {
                        choice.message.tool_calls.forEach(call => {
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
                answerObj.choices.forEach(each => {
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
            console.log(matchWeb)

            const webValue = matchWeb[1]

            const fixedJsonString = webValue.replace(/(\|\n\|)/g, '<br>')

            console.log(fixedJsonString, 'messageJson.value')
            // JS把字符串转成json对象
            messageJson.value = JSON.parse(fixedJsonString)
          }
        }

        // 暂无id，retry 业务
      },

      onclose() {
        agentStatusRunning.value = false
        console.log('SSE接收信息 断开') // 监听后端断开，前端主动断开
        typing.value = false
        // agentText.value = agentText.value.replace(/\n/g, '<br>')
        agentText.value = agentText.value.replace(/<br>/g, '\n')


        dataFromParent.value[dataFromParent.value.length - 1].content = agentText.value
        dataFromParent.value[dataFromParent.value.length - 1].messageJson = messageJson.value

        ctrl.abort()
        saveAssistChatDetails(agentText, messageJson)
      },

      onerror(err) {
        agentStatusRunning.value = false
        console.log('SSE接收信息 异常' + err)
        typing.value = false
        throw err // 必须throw才能停止
      },
    }
  )
}
// const getAgentOld = async (question) => {
//   //  历史问答记录
//   const history = []
//   if (dataFromParent.value.length > 0) {
//     dataFromParent.value.forEach((item, index) => {
//       if (item.type == 'user') {
//         history.push({
//           human_message: item.content,
//         })
//       }
//       else {
//         history.push({
//           ai_message: item.content,
//         })
//       }
//     })
//   }

//   const datas = dataFromParent.value
//   agentText.value = ''
//   messageJson.value = []
//   dataFromParent.value = datas.concat({
//     headImg: 'images/home/headportrait.png',
//     name: '我',
//     time: '09：12 AM',
//     content: question,
//     chatType: 0,
//     type: 'user',
//   })
//   addchatDetails({
//     content: question,
//     type: 'user',
//     isNew: 0,
//     sessionListId: chatListId.value,
//     chatType: 1,
//   })
//   removeQueryParams()
//   typing.value = true
//   const ctrl = new AbortController()
//   const data = dataFromParent.value

//   dataFromParent.value = data.concat({
//     headImg: 'images/home/aiimage.png',
//     name: 'AI说明书',
//     time: '09：12 AM',
//     content: '',
//     chatType: 0,
//     type: 'assistant',
//   })
//   // 回答
//   fetchEventSource(import.meta.env.VITE_MODEL_API_URL + '/kb_chat/kb_chat_stream_zhipu?question=' + question + '&web_search=true', {
//     method: 'POST',

//     headers: {
//       Authorization: '',
//       'Content-Type': 'application/json',
//     },

//     body: JSON.stringify(history),

//     signal: ctrl.signal,

//     openWhenHidden: true,

//     onmessage(msg) {
//       if (msg.data) {
//         const contentRegex = /content='(.*?)'/
//         const webRegex = /web_search=(\[.*?\])/s

//         const match = msg.data.match(contentRegex)
//         const matchWeb = msg.data.match(webRegex)

//         if (match) {
//           // match[1] 包含匹配到的content的值
//           const contentValue = match[1]

//           // if (contentValue.includes('\n')) {
//           //   console.log("包含换行符");
//           //   contentValue = contentValue
//           //     .replace(/\n\n/g, '<br><br>')  // 处理 \n\n 的情况
//           //     .replace(/\n/g, '<br>')        // 处理 \n 的情况
//           //     .replace(/\n\n/g, '<br><br>')      // 处理 \n\n 的情况
//           //     .replace(/\n/g, '<br>');           // 处理剩余的单个 \n 的情况
//           // }
//           agentText.value += contentValue.replace(/\\n/g, '<br>')

//           // 正则表达式匹配格式：<br><br>+数字+.（文字内容）：<br>,使用负向前瞻确保不匹配已经被<strong>标签包裹的内容
//           const regex = /(?<!<strong>)<br>\s*<br>\s*(\d+)\.\s*(.*?)：(?!<\/strong>)/g

//           // 检查文本是否符合格式，并进行格式化
//           agentText.value = agentText.value.replace(regex, (match, p1, p2) => {
//             return `<strong><br><br>${p1}. ${p2}：</strong>`
//           })

//           dataFromParent.value[dataFromParent.value.length - 1].content = agentText.value
//           dataFromParent.value[dataFromParent.value.length - 1].messageJson = messageJson.value
//         }
//         if (matchWeb) {
//           const webValue = matchWeb[1]
//           let fixedJsonString = webValue.replace(/"/g, '\\"').replace(/'/g, '"').replace('&#39', '"').replace(/&quot/g, '"')

//           // 特殊处理没有规范化返回的JSON字符串---结尾是]结尾不是'}]结尾
//           if (fixedJsonString.slice(-2) === ' ]') {
//             fixedJsonString = fixedJsonString + '"}]'
//           }
//           // JS把字符串转成json对象
//           messageJson.value = JSON.parse(fixedJsonString)
//         }
//       }
//       else {
//         console.log('SSE接收信息 非指定类型', msg)
//       }
//     },

//     onclose() {
//       console.log('SSE接收信息 断开') // 监听后端断开，前端主动断开
//       typing.value = false
//       agentText.value = agentText.value.replace(/\n/g, '<br>')

//       dataFromParent.value[dataFromParent.value.length - 1].content = agentText.value
//       dataFromParent.value[dataFromParent.value.length - 1].messageJson = messageJson.value

//       ctrl.abort()
//       try {
//         addchatDetails({
//           content: agentText.value,
//           type: 'assistant',
//           isNew: 0,
//           sessionListId: chatListId.value,
//           ref: JSON.stringify(messageJson.value),
//           chatType: 1,
//         })
//       }
//       catch (error) {
//         console.error('Error in addchatDetails:', error)
//       }
//     },

//     onerror(err) {
//       console.log('SSE接收信息 异常' + err)
//       typing.value = false

//       throw err // 必须throw才能停止
//     },
//   })
// }

const upchatList = (content) => {
  const option = {
    content: content,
    type: 'assistant',
    isNew: 0,
    sessionListId: chatListId.value,
  }
  addchatDetails(option)
}

const removeQueryParams = () => {
  router.replace({ query: {} }).catch((err) => {
    console.error('Failed to remove query parameters:', err)
  })
}

const toChatList = (e) => {
  toChatListData.value.push({ ai_message: e })
}

// 生命周期钩子
onMounted(() => {
  // getHistory();
  if (route.query.msg) {
    addchatList({
      title: decodeURIComponent(route.query.msg),
      chatType: '1',
    })
  }
  else {
    if (route.query.chatid) {
      // chatListId onMounted赋值
      chatListId.value = route.query.chatid
      console.log('chatListId.value', chatListId.value)
      getChatDetailsList(route.query.chatid)
    }
    else {
      router.push({ path: '/migpt' })
    }
  }
})
watch(
  () => router.currentRoute.value,
  (newValue) => {
    console.log(newValue, '---newValue')
    if (newValue.query.chatid) {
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
      align-items: center;
      /* 垂直居中 */
      justify-content: center;
      /* 水平居中 */
      width: 330px;
      margin-left: auto;

      .word {
        display: flex;
        align-items: center;
        /* 垂直居中 */
        justify-content: center;
        /* 水平居中 */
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
      padding: 24px 0 24px 24px;
      background: #e9ebf7;
      padding: 10px;
      overflow-y: scroll;
      border-radius: 8px 8px 8px 8px;

      .chat-content-left-tit {
        font-weight: bold;
        font-size: 24px;
        color: #272b33;
        margin-bottom: 29px;
      }

      .chat-search-input {
        margin-top: 24px;
      }
    }

    .chat-content-right {
      flex: 1;
      overflow: hidden;

      .chat-content-right-box {
        margin: 0 auto;
        width: 992px;
        height: 90vh;
      }
    }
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
