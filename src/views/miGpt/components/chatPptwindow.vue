<template>
  <div class="chat-window">
    <div class="botoom">
      <div class="chat-content" ref="chatContent" v-if="parentProp.length">
        <div
          class="chat-wrapper"
          v-for="(item, index) in parentProp"
          :key="item.id"
        >
        <!-- 回答部分 -->
          <div class="chat-friend" v-if="item.uid !== '1001'">
            <div class="chat-img" v-if="item.chatType == 1">
              <img
                :src="item.msg"
                alt="表情"
                v-if="item.extend.imgType == 1"
                style="width: 100px; height: 100px"
              />
              <el-image :src="item.msg" :preview-src-list="srcImgList" v-else>
              </el-image>
            </div>
            <div class="info-time">
              <img :src="item.headImg" alt="" />
            </div>

            <div
              class="chat-text chat-ppt"
              id="chatText"
              v-if="item.chatType == 0"
            >
              <div class="maskModel" v-if="!isShow">
                <!-- <img
                  src="/images/loading.gif"
                  alt=""
                  width="200"
                  height="200"
                /> -->
                <div class="percentage">
                  <el-progress
                    :text-inside="true"
                    :stroke-width="20"
                    :percentage="percentage"
                    status="exception"
                    color="linear-gradient(to right, #8F75FF , #D466FF)"
                  />
                  <div class="typing-container">
                    <div class="typing-text">正在自组织内容...</div>
                    <div class="typing-text">正在获取数据...</div>
                    <div class="typing-text">正在生成报告...</div>
                  </div>
                </div>
              </div>
              <Generate :inputMsg="question" v-else="isShow" />
              <ExportPPTX v-if="isShow" />
            </div>
          </div>
          <!-- 我的提问 -->
          <div class="chat-me" v-else>
            <div class="info-time">
              <img :src="item.headImg" alt="" />
            </div>

            <div
              class="chat-text"
              v-if="item.chatType == 0"
              v-html="item.msg"
            ></div>
            <div
              class="info-time"
              v-if="typing && parentProp.length == index + 1"
            >
              <img
                src="https://statics.moonshot.cn/kimi-chat/static/loading.74ff2bd1.apng"
                width="30px"
                height="30px"
              />
            </div>
            <div class="chat-img" v-if="item.chatType == 1">
              <img
                :src="item.msg"
                alt="表情"
                v-if="item.extend.imgType == 1"
                style="width: 100px; height: 100px"
              />
              <el-image
                style="max-width: 300px; border-radius: 10px"
                :src="item.msg"
                :preview-src-list="srcImgList"
                v-else
              >
              </el-image>
            </div>
          </div>
        </div>
      </div>
      <div class="chatInput-bottom">
        <div class="chatInputs">
          <div class="chatInputs-input">
            <el-input
              class="inputs"
              placeholder="点击输入要分析的对象"
              v-model="inputMsg"
              @keydown="handleKeydown"
              ref="inputRef"
            />
          </div>
          <div class="send-btn" @click="sendMsg"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { animation } from '../../../utils/util'
import Generate from '../../pdf/generate.vue'
import ExportPPTX from './ExportPPTX.vue'
import { useUserStore } from '@/store/user'
import axios from 'axios'
import { useSlidesStore } from '@/store'
import { useRouter, useRoute } from 'vue-router'

const route = useRoute()
const store = useSlidesStore()
const props = defineProps({
  parentProp: Array,
  sendAgent: Function,
  isppt: Boolean,
})
const inputRef = ref(null)
const typing = ref(true)
const percentage = ref(0)
console.log(props.parentProp)
const chatList = ref([])
const inputMsg = ref('')
const question = ref('')
const isShow = ref(false)

const friendInfo = ref({})
const srcImgList = ref([])

const getFriendChatMsg = async () => {
  const res = props.parentProp
  chatList.value = res
  chatList.value.forEach((item) => {
    if (item.chatType == 2 && item.extend.imgType == 2) {
      srcImgList.value.push(item.msg)
    }
  })
  scrollBottom()
}

onMounted(() => {
  getFriendChatMsg()
  nextTick(() => {
    inputRef.value.focus()
  })
})
const changeTyping = (val) => {
  typing.value = val
}
function handleKeydown(event) {
  if (event.keyCode === 13) {
    // 回车键的键盘码是13
    sendMsg()
  }
}
const sendMsg = () => {
  console.log(props.parentProp.length, '---arentProp.length>')
  if (props.parentProp.length > 1 && !isShow.value) {
    return
  }
  percentage.value = 0
  isShow.value = false

  props.sendAgent(inputMsg.value)
  scrollBottom()
  question.value = inputMsg.value
  getInitialState()

  inputMsg.value = ''

}
console.log('route.query,', route.query)
async function getInitialState() {
  if (route.query) {
    try {
      const response = await axios.get(route.query.p)
      changeContent(response.data['_object'].slides)
      // store.$state = ({
      //   ...response.data['_object']
      // });
    }
    catch (error) {
      console.error('Error fetching slides data:', error)
    }
  }
}
const userStore = useUserStore()

const token = userStore.token // 假设你的token存储在用户状态中
function wrapTextToWidth(text, width, fontMetrics) {
  // 假设每个字符的宽度为fontMetrics，这里简化处理，实际应用中可能需要根据字体和字号调整
  const charWidth = fontMetrics || 7 // 假设每个字符平均宽度为7px

  let wrappedText = ''
  let currentLine = ''
  for (let i = 0; i < text.length; i++) {
    // 检查当前行加上下一个字符是否超出宽度限制
    if ((currentLine.length + 1) * charWidth > width) {
      // 如果超出，将当前行添加到wrappedText并开始新的一行
      wrappedText += currentLine + '<br>'
      currentLine = text[i]
    }
    else {
      // 如果没有超出，继续添加字符
      currentLine += text[i]
    }
  }

  // 添加最后一行（如果没有被<br>打断的话）
  wrappedText += currentLine

  return wrappedText
}
let aiTextLength = 0 // 累计请求ai数量
let aiRequestLength = 0 // 累计请求ai数量
const replaceContentExcludingSpan = (htmlString, replacementText) => {
  // 正则表达式匹配非 <span> 标签内的内容
  const regex = /<[^/](?:(?!<span[^>]*>).)*?>[^<]+<\/[^>]+>/gi

  // 使用 replace 方法和正则表达式进行替换
  const newHtmlString = htmlString.replace(regex, (match) => {
    // 替换匹配到的非 <span> 标签内的内容
    // 这里我们只替换掉 <p> 标签的内容，因为示例中只有 <p> 标签
    // 如果有其他标签也需要替换，可以调整正则表达式或逻辑
    return match.replace(/(>[^<]+<\/)/i, `>${replacementText}</`)
  })

  return newHtmlString
}
// 修改后的 processTextElement 函数
async function processTextElement(element, question, token) {
  if (element.ai) {

    // 假设aiTextLength是全局变量，用于跟踪AI处理的文本数量
  }
  percentage.value = Math.floor((aiTextLength / aiRequestLength) * 100)
  try {
    // 发送顺序的axios请求
    const response = await axios.post(
      import.meta.env.VITE_MODEL_API_URL +
        '/custom_chat/non_stream_chat?internet_chat=true&question=' +
        element.ai.replace('{{title}}', question),
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        timeout: 0,
      }
    )

    // 假设API返回的数据是新的文字内容
    if (response.data) {
      const dataString = response.data.data
      const text = dataString // 获取新的文字内容
      aiTextLength++

      // 替换掉标签里的文字
      element.content = replaceContentExcludingSpan(element.content, text)
    }
  }
  catch (error) {
    console.error('请求失败:', error)
    aiTextLength++
  }
}

// 修改后的 changeContent 函数
async function changeContent(dataArray) {
  for (const page of dataArray) {
    for (const element of page.elements) {
      if (
        element.type === 'text' &&
        element.hasOwnProperty('ai') &&
        element.ai
      ) {
        console.log(element.ai, '--------aelement')
        aiRequestLength++
      }
    }
  }
  for (const page of dataArray) {
    console.log(
      page.elements,
      '---- page.elements',
      aiRequestLength,
      aiTextLength
    )
    for (const element of page.elements) {
      if (
        element.type === 'text' &&
        element.hasOwnProperty('ai') &&
        element.ai
      ) {
        await processTextElement(element, question.value, token)
      }
    }
    // 更新页面内容
    store.setSlides(dataArray)
  }
  // 检查所有请求是否完成
  if (aiRequestLength === aiTextLength) {
    isShow.value = true
    scrollBottom()
  }
}

const scrollBottom = () => {
  nextTick(() => {
    const scrollDom = ref(null)
    scrollDom.value = document.querySelector('.chat-content')
    animation(
      scrollDom.value,
      scrollDom.value.scrollHeight - scrollDom.value.offsetHeight
    )
  })
}

// ... 其他方法不变，确保使用 ref 来声明响应式数据
</script>

<style lang="scss" scoped>
.chat-window {
  width: 100%;
  height: 16vh;
  position: relative;

  .top {
    margin-bottom: 50px;
    &::after {
      content: "";
      display: block;
      clear: both;
    }
    .head-pic {
      float: left;
    }
    .info-detail {
      float: left;
      margin: 5px 20px 0;
      .name {
        font-size: 20px;
        font-weight: 600;
        color: #fff;
      }
      .detail {
        color: #9e9e9e;
        font-size: 12px;
        margin-top: 2px;
      }
    }
    .other-fun {
      float: right;
      margin-top: 20px;
      span {
        margin-left: 30px;
        cursor: pointer;
      }
      // .icon-tupian {

      // }
      input {
        display: none;
      }
    }
  }
  .botoom {
    width: 100%;
    height: 105vh;
    border-radius: 20px;
    padding: 20px;
    box-sizing: border-box;
    position: relative;
    .chat-content {
      width: 100%;
      height: 75%;
      overflow-y: scroll;
      padding: 20px;
      box-sizing: border-box;
      margin-bottom: 200px;
      &::-webkit-scrollbar {
        width: 0; /* Safari,Chrome 隐藏滚动条 */
        height: 0; /* Safari,Chrome 隐藏滚动条 */
        display: none; /* 移动端、pad 上Safari，Chrome，隐藏滚动条 */
      }
      .chat-wrapper {
        position: relative;
        word-break: break-all;
        .chat-friend {
          width: 100%;
          float: left;
          margin-bottom: 20px;
          display: flex;

          .chat-text {
            padding: 20px;
            border-radius: 20px 20px 20px 5px;
            background-color: #ffffff;
            font-weight: 400;
            font-size: 16px;
            color: #272b33;
            width: 870px;
            background: #ffffff;
            box-shadow: 0px 2px 12px 0px rgba(2, 31, 81, 0.1);
            border-radius: 16px 16px 16px 16px;
            border: 1px solid #d3dae5;
          }
          .chat-ppt {
            position: relative;
            min-height: 400px;
          }
          .maskModel {
            width: 100%;
            height: 100%;
            background: rgba(255, 255, 255, 0.5);
            position: absolute;
            left: 0;
            top: 0;
            text-align: center;
            color: #333;
            font-size: 20px;
            font-weight: bold;
            img {
              margin: 50px auto 10px;
            }
          }
          .chat-img {
            img {
              width: 100px;
              height: 100px;
            }
          }
          .info-time {
            margin: 10px 0;
            color: #fff;
            font-size: 14px;
            overflow: hidden;
            img {
              width: 30px;
              height: 30px;
              border-radius: 50%;
              vertical-align: middle;
              margin-right: 10px;
            }
            span:last-child {
              color: rgb(101, 104, 115);
              margin-left: 10px;
              vertical-align: middle;
            }
          }
        }
        .chat-me {
          width: 100%;
          float: right;
          margin-bottom: 20px;
          position: relative;
          display: flex;
          .chat-text {
            float: right;
            max-width: 90%;
            padding: 20px;
            border-radius: 20px 20px 5px 20px;
            color: #fff;
            font-weight: bold;
            font-size: 16px;
            color: #272b33;
            line-height: 19px;
          }
          .chat-img {
            img {
              max-width: 300px;
              max-height: 200px;
              border-radius: 10px;
            }
          }
          .info-time {
            margin: 10px 0;
            color: #fff;
            font-size: 14px;
            display: flex;
            justify-content: flex-end;

            img {
              width: 30px;
              height: 30px;
              border-radius: 50%;
              vertical-align: middle;
              margin-left: 10px;
            }
            span {
              line-height: 30px;
            }
            span:first-child {
              color: rgb(101, 104, 115);
              margin-right: 10px;
              vertical-align: middle;
            }
          }
        }
      }
    }
    .chatInput-bottom {
      position: fixed;
      bottom: 60px;
      margin:  0 10px;
      width: 100%;
      padding-left: 50px;
      .search-tips {
        font-weight: 400;
        font-size: 14px;
        color: #6b7380;
        margin: 16px auto;
        text-align: left;
        .tips {
          cursor: pointer;
        }
        span {
          margin-right: 16px;
        }
      }
      .search-tips .tips:hover {
        color: #021f51;
      }
    }
    .chatInputs {
      display: flex;
      width: 870px;
      height: 60px;

      background: #ffffff;
      box-shadow: 0px 2px 12px 0px rgba(2, 31, 81, 0.1);
      border-radius: 16px 16px 16px 16px;
      border: 1px solid #d3dae5;
      overflow: hidden;
      padding: 0 20px;
      align-items: center;
      justify-items: center;
      .chatInputs-input {
        flex: 1;
      }
      .inputs {
        border: 0;
        line-height: 50px;
        font-size: 16px;
        width: 95%;
        &:focus {
          outline: none;
        }
      }
      .send-btn {
        width: 56px;
        height: 40px;
        background-image: url("/images/home/send.png");
        background-position: center;
        background-size: contain;
        background-repeat: no-repeat;
        cursor: pointer;
      }
    }
  }
}
.percentage {
  margin: 180px auto;
  width: 70%;
  line-height: 30px;

  span{
    color: #fff;
  }
}
@keyframes fadeInOut {
  0% { opacity: 1; }
  33.333% { opacity: 0; }
  66.666% { opacity: 0; }
  100% { opacity: 1; }
}
.typing-container{
  margin-top: 20px;
  position: relative;
  text-align: center;

}
.typing-text {
  opacity: 0;
  left: 50%;
  margin-left: -80px;
  animation: fadeInOut 10s infinite; /* 5秒完成一个循环 */
  position: absolute;
}

/* 为每段文案设置不同的动画延迟 */
.typing-text:nth-child(1) {
  animation-delay: 0s;
}
.typing-text:nth-child(2) {
  animation-delay: 2.5s; /* 5s * 1/3 */
}
.typing-text:nth-child(3) {
  animation-delay: 5s; /* 5s * 2/3 */
}
</style>
<style lang="less">
.percentage {
  span{
    color: #fff!important;
  }
}
.inputs {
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
.chat-text {
  span,
  p,
  h1 {
    border-right: 0.1em solid;
    white-space: nowrap;
    overflow: hidden;
    animation: typing 3s steps(26, end),
      cursor-blink 0.5s step-end infinite alternate;
    animation-fill-mode: forwards; /* 保留动画最后一帧的样式 */
    white-space: pre-wrap; /* 保持空白符和换行符，允许在空白符处换行 */
    word-wrap: break-word; /* 允许在单词内换行 */
    overflow-wrap: break-word; /* 允许在单词内换行 */
    margin: 0; /* 去掉p标签的默认外边距 */
    font-family: "Microsoft Yahei"; /* 设置字体 */
    color: #333; /* 设置字体颜色 */
    height: auto; /* 让高度自适应内容 */
    line-height: 1.5; /* 设置合适的行高，防止文字被截断 */
  }
}

@keyframes typing {
  from {
    width: 0;
  }
  to {
    width: 100%;
    border: 0;
  } /* 根据实际文本长度调整 */
}

@keyframes cursor-blink {
  50% {
    border-color: transparent;
    border: 0;
  }
}
</style>

