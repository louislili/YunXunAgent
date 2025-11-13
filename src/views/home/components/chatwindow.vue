<template>
  <div class="chat-window">
    <div class="chat-content chat-content-box" ref="chatContent" @scroll="handleScroll">
      <div class="chat-wrapper" v-for="(item, index) in parentProp" :key="item.id">
        <div class="chat-friend" v-if="item.type !== 'user'">
          <!-- <div class="info-time mr9">
            <img src="@/assets/images/home/icon-ai.jpg" alt="" />
          </div> -->
          <div style="width: calc(100% - 41px)">
            <div class="m-chat-text-topCont" v-if="agentTips && index === parentProp.length - 1">
              <div class="agent-tips">
                <div class="loading-dot"></div>
                <div>{{ agentTips }}</div>
              </div>
            </div>
            <!-- 预制问题 chatType 1 预制问题-->
            <div class="m-chat-text" v-if="item.chatType == 6">
              <div class="m-chat-text-tip">文件解析：</div>
              <div class="m-chat-text-outline">
                {{ item.outline }}
              </div>
              <div class="m-chat-text-tip">你可以试着问我：</div>
              <div class="m-chat-text-problem" v-for="q in item.problemData" @click="handleGent(q)">
                {{ q }}
              </div>
            </div>
            <!-- 绘画 -->
            <div class="m-chat-text" v-else-if="item.chatType == 4">
              <el-image
                v-if="item.content"
                style="width: 400px; height: 400px"
                :src="item.content[0]"
                :zoom-rate="1.2"
                :max-scale="7"
                :min-scale="0.2"
                :preview-src-list="item.content"
                :initial-index="4"
                fit="cover"
              />
              <img v-else src="/images/imgloding.gif" alt="" width="100px" />
            </div>

            <!-- 正常对话 -->
            <div class="m-chat-text" id="chatText" v-else>
              <!-- 查询到的知识点并总结： -->
              <div class="mb20">
                <Typewriter v-if="item.messageJson || item.ref" :messageJson="item.messageJson || item.ref" />
              </div>
              <div v-if="index === parentProp.length - 1">
                <v-md-preview class="md-preview-css" :text="agentText || item.content"></v-md-preview>
                <div v-if="!agentStatusRunning && item.content" class="flex-row-center">
                  <el-tooltip content="喜欢" placement="top">
                    <div class="copy-icon-box" @click="handleLikeStatus(item, index, 'like')">
                      <img v-if="item.likeStatus === 1" src="@/assets/images/interact/icon-like-active.png" alt="" />
                      <img v-else src="@/assets/images/interact/icon-like.png" alt="" />
                    </div>
                  </el-tooltip>
                  <el-tooltip content="不喜欢" placement="top">
                    <div class="copy-icon-box" @click="handleLikeStatus(item, index, 'dislike')">
                      <img v-if="item.likeStatus === 2" src="@/assets/images/interact/icon-dislike-active.png" alt="" />
                      <img v-else src="@/assets/images/interact/icon-dislike.png" alt="" />
                    </div>
                  </el-tooltip>
                  <el-tooltip content="复制" placement="top">
                    <div class="copy-icon-box" @click="copyTextToClipboard(item.content)">
                      <img src="@/assets/images/interact/icon-copy.png" alt="" />
                    </div>
                  </el-tooltip>
                  <el-tooltip content="重新生成" placement="top">
                    <div class="copy-icon-box" @click="handelReGenerate(item, index)">
                      <img src="@/assets/images/interact/icon-reload.png" alt="" />
                    </div>
                  </el-tooltip>
                </div>
                <div class="mt19">
                  <div class="question-box cursor-pointer" v-for="(item, index) in questionList" :key="index" @click="props.sendAgent(item)">
                    {{ item }}
                  </div>
                </div>
              </div>
              <div v-else>
                <v-md-preview class="md-preview-css" :text="item.content"></v-md-preview>
                <div v-if="item.content" class="flex-row-center">
                  <el-tooltip content="喜欢" placement="top">
                    <div class="copy-icon-box" @click="handleLikeStatus(item, index, 'like')">
                      <img v-if="item.likeStatus === 1" src="@/assets/images/interact/icon-like-active.png" alt="" />
                      <img v-else src="@/assets/images/interact/icon-like.png" alt="" />
                    </div>
                  </el-tooltip>
                  <el-tooltip content="不喜欢" placement="top">
                    <div class="copy-icon-box" @click="handleLikeStatus(item, index, 'dislike')">
                      <img v-if="item.likeStatus === 2" src="@/assets/images/interact/icon-dislike-active.png" alt="" />
                      <img v-else src="@/assets/images/interact/icon-dislike.png" alt="" />
                    </div>
                  </el-tooltip>
                  <el-tooltip content="复制" placement="top">
                    <div class="copy-icon-box" @click="copyTextToClipboard(item.content)">
                      <img src="@/assets/images/interact/icon-copy.png" alt="" />
                    </div>
                  </el-tooltip>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="mb44" v-else>
          <div class="chat-me" v-if="!showEditInput">
            <div class="chat-me-box">
              <div class="m-chat-text" v-html="item.msg || item.content"></div>
            </div>
            <div v-if="index === lastUserIndex">
              <el-tooltip content="修改" placement="top">
                <div class="chat-me-edit ml9" @click="handelEditQuestion(item.msg || item.content)">
                  <img src="@/assets/images/home/icon-edit.png" alt="修改" />
                </div>
              </el-tooltip>
            </div>
            <div class="temp-box ml9" v-else></div>
          </div>
          <div v-else>
            <div class="chat-me" v-if="index === lastUserIndex">
              <div :class="{ 'chat-me-box-input': true, 'chat-me-box-input-focus': isFocused }">
                <el-input class="inputs" v-model="questionInputValue" ref="editInputRef" @focus="isFocused = true" @blur="isFocused = false" />
              </div>
              <div class="chat-me-edit ml9" @click="submitQuestion(item, index)">
                <el-icon color="#6DB264" size="14"><Select /></el-icon>
              </div>
              <div class="chat-me-edit ml9" @click="showEditInput = false">
                <el-icon size="14"><CloseBold /></el-icon>
              </div>
            </div>
            <div class="chat-me" v-else>
              <div class="chat-me-box">
                <div class="m-chat-text" v-html="item.msg || item.content"></div>
              </div>
              <div class="temp-box ml9"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="chatInput-bottom">
      <div class="chatInput-bottom-img" v-if="bottomBtn" @click="scrollBottom">
        <img class="bounce" src="/images/bottom.png" alt="" />
      </div>
      <!-- 输入框 -->
      <!-- <div class="search-tips" v-if="tip">
          <span>试试输入：</span>
          <span class="tips" v-for="(item, index) in randomTips" :key="index" @click="c_search_tips(item)">{{ item.question }}</span>
        </div>
        <div class="chatInputs" v-if="isInput">
          <div class="chatInputs-input">
            <el-input class="inputs" :placeholder="chatPlaceholder" v-model="inputMsg" @keydown="handleKeydown" ref="inputRef" v-if="!isSlot" />
            <slot></slot>
          </div>
          <div class="send-btn" @click="sendMsg"></div>
        </div> -->
    </div>
  </div>
</template>

<script setup>
import { debounce, throttle } from 'lodash'
import request from '@/utils/request'
import message from '@/utils/message'
import MarkdownIt from 'markdown-it'
const markdown = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true,
})
import { ref, onMounted, onUnmounted, watch, nextTick, computed, defineEmits } from 'vue'
import { animation } from '@/utils/util'
import Typewriter from './Typewriter.vue'
import { tipsList } from '@/utils/aiTips'
const props = defineProps({
  parentProp: Array,
  sendAgent: Function,
  reloadAgent: Function,
  deletechatDetails: Function,
  updateLikeStatus: Function,
  upchatList: Function,
  toChatList: Function,
  changeTyping: Function,
  agentText: String,
  agentTips: String,
  agentStatusRunning: {
    type: Boolean,
    default: false,
  },
  typing: Boolean,
  messageJson: Array,
  tip: {
    type: Boolean,
    default: true,
  },
  chatPlaceholder: {
    type: String,
    default: '点击输入你的问题',
  },
  isSlot: String,
  isInput: {
    type: Boolean,
    default: true,
  },
  questionList: {
    type: Array,
    default: () => [],
  },
})

const showEditInput = ref(false)
const isFocused = ref(false) // 用于跟踪焦点状态
const questionInputValue = ref(null) // 编辑问题输入值
const editInputRef = ref(null)

const chatContent = ref(null)
const bottomBtn = ref(false)
const emit = defineEmits(['renderedGent'])
// watch(() => props.agentText, (newValue, oldValue) => {
//   typing.value = false
// })
const formattedAgentText = computed(() => {
  return props.agentText.replace(/\\n/g, '<br>')
})
function preventScrolling(event) {
  event.preventDefault()
}
const lastUserIndex = ref(null)
watch(
  () => props.parentProp,
  (newValue) => {
    // 寻找 typw 为 "user" 的对象最后一次出现的索引 --只能对最后一个问题进行编辑
    lastUserIndex.value = newValue.reduce((acc, obj, index) => {
      return obj.type === 'user' ? index : acc
    }, -1)
    showEditInput.value = false
    isFocused.value = false
    questionInputValue.value = ''

    // 当 agentText 变化时，formattedAgentText 会自动更新
    // console.log('在这触发的parentProp')
    if (newValue) {
      bottomBtn.value = false
      // scrollBottom()
    }
  }
)

const inputRef = ref(null)

const chatList = ref([])
const inputMsg = ref('')
const friendInfo = ref({})
const srcImgList = ref([])
const tips = ref(tipsList)
const randomTips = computed(() => {
  // 创建数组的深拷贝
  const tipsCopy = tips.value.map((item) => ({ ...item }))
  // 打乱数组顺序
  for (let i = tipsCopy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[tipsCopy[i], tipsCopy[j]] = [tipsCopy[j], tipsCopy[i]] // 交换元素
  }
  // 返回随机的3条数据
  return tipsCopy.slice(0, 3)
})

const getFriendChatMsg = async () => {
  const res = props.parentProp
  chatList.value = res
}

onMounted(() => {
  getFriendChatMsg()
  // nextTick(() => {
  //   inputRef.value.focus()
  // })
  if (chatContent.value) {
    chatContent.value.addEventListener('scroll', handleScroll)
  }
})
onUnmounted(() => {
  if (chatContent.value) {
    chatContent.value.removeEventListener('scroll', handleScroll)
  }
})

// 组件卸载时移除滚动监听
// watch(chatContent, (newVal, oldVal) => {
//   console.log('22')

//   if (oldVal) {
//     oldVal.removeEventListener('scroll', handleScroll)
//   }
//   if (newVal) {
//     newVal.addEventListener('scroll', handleScroll)
//   }
// })
watch(
  () => props.agentText,
  (newValue) => {
    if (newValue) {
      scrollBottom()
    }
    // if (!bottomBtn.value) {
    //   handleScroll()
    // }
  }
)

function handleKeydown(event) {
  if (event.keyCode === 13) {
    // 回车键的键盘码是13
    sendMsg()
  }
}
function c_search_tips(item) {
  console.log(item.question)
  inputMsg.value = item.question
  sendMsg()
}
const sendMsg = () => {
  if (props.typing) {
    return
  }
  if (!props.isSlot && (inputMsg.value == '' || inputMsg.value == null)) {
    return
  }
  props.sendAgent(inputMsg.value || props.isSlot)
  scrollBottom()
  inputMsg.value = ''
  props.changeTyping(true)
}

const scrollBottom = debounce(() => {
  nextTick(() => {
    if (chatContent.value) {
      animation(chatContent.value, chatContent.value.scrollHeight - chatContent.value.offsetHeight)
    }
  })
}, 100)

// 判断滚动条是否在底部
const handleScroll = (event) => {
  // 滚动事件处理逻辑
  const { scrollTop, scrollHeight, clientHeight } = event.target

  // 控制跳转到底部按钮
  if (scrollHeight - scrollTop <= clientHeight + 20 || scrollHeight - scrollTop <= clientHeight - 20) {
    bottomBtn.value = false
  }
  else {
    bottomBtn.value = true
  }
}
const handleGent = (q) => {
  props.sendAgent(q)
  scrollBottom()
}
const copyTextToClipboard = (textToCopy) => {
  // navigator clipboard 需要https等安全上下文
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(textToCopy)
    message.success('文本已复制到剪贴板')
    return
  }
  // 创建text area
  const textArea = document.createElement('textarea')
  textArea.value = textToCopy
  // 使text area不在viewport，同时设置不可见
  textArea.style.position = 'absolute'
  textArea.style.opacity = 0
  textArea.style.left = '-999999px'
  textArea.style.top = '-999999px'
  document.body.appendChild(textArea)
  textArea.focus()
  textArea.select()
  const success = document.execCommand('copy')
  textArea.remove()

  if (success) {
    message.success('文本已复制到剪贴板')
  }
  else {
    message.error('复制失败，请手动复制')
  }
  textArea.remove()
}
const handleLikeStatus = (item, index, type) => {
  let resultStatus = null
  if (type === 'like') {
    resultStatus = item.likeStatus === 1 ? 0 : 1
  }
  else {
    resultStatus = item.likeStatus === 2 ? 0 : 2
  }

  const data = {
    id: item.id,
    likeStatus: resultStatus,
  }
  request.post(`/knowledge/chat_details/like`, data).then((res) => {
    if (res.code === 200) {
      props.updateLikeStatus(index, data.likeStatus)
    }
  })
}
const handelReGenerate = (item, index) => {
  const question = props.parentProp[index - 1].content
  props.reloadAgent(item, question)
}

const handelEditQuestion = (item) => {
  showEditInput.value = true
  questionInputValue.value = item
  nextTick(() => {
    editInputRef.value[0].focus()
  })
}
const submitQuestion = async (item, index) => {
  showEditInput.value = false
  if (props.parentProp[index + 1]?.id) {
    await props.deletechatDetails(props.parentProp[index + 1].id) // 删除回答
  }
  await props.deletechatDetails(item.id) // 删除问题
  await props.sendAgent(questionInputValue.value)
}
</script>

<style lang="scss" scoped>
pre {
  white-space: pre-wrap; /* 保留空格和换行符，同时允许自动换行 */
}
.chat-window {
  width: 100%;
  height: 100%;
  position: relative;
  overflow-y: scroll;
  overflow-x: hidden;
  .copy-icon-box {
    width: 22px;
    height: 22px;
    border-radius: 6px;
    border: 1px solid rgba(79, 89, 102, 0.12);
    cursor: pointer;
    margin-right: 9px;
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    img {
      width: 16px;
      height: 16px;
    }
  }
  .copy-icon-box:hover {
    background: #f6f6f6;
  }
  .copy-icon-box-active {
    background: #f6f6f6;
  }
  .question-box {
    width: fit-content;
    border-radius: 8px;
    border: 1px solid rgba(79, 89, 102, 0.12);
    font-size: 13px;
    color: #5a6b70;
    line-height: 18px;
    padding: 7px 12px;
    margin-bottom: 8px;
  }
  .question-box:hover {
    width: fit-content;
    border-radius: 8px;
    border: 1px solid rgba(79, 89, 102, 0.12);
    font-size: 13px;
    color: #2c2c36;
    line-height: 18px;
    padding: 7px 12px;
    margin-bottom: 8px;
    background: #f6f6f6;
  }
  .m-chat-text-topCont {
    font-size: 16px;
    padding: 12px;
    .agent-tips {
      height: 25px;
      min-width: 87px;
      display: flex;
      align-items: center;
      border-radius: 8px;
      width: max-content;
      color: #8a95a7;
      background-color: #e3eaf4;
      padding: 4px 10px;
      font-size: 14px;
    }
    .loading-dot {
      width: 8px;
      height: 8px;
      margin-right: 4px;
      background-color: #8a95a7; /* 圆点的颜色 */
      border-radius: 50%; /* 使div变成圆形 */
      animation: blink 1s linear infinite; /* 动画名称，持续时间，速度曲线，迭代次数 */
    }

    /* 定义动画 */
    @keyframes blink {
      0%,
      100% {
        opacity: 1; /* 开始和结束时完全显示 */
      }
      50% {
        opacity: 0; /* 中间阶段完全透明 */
      }
    }
  }
  .m-chat-text-tip {
    font-weight: bold;
    font-size: 18px;
    color: #272b33;
  }
  .m-chat-text-problem {
    font-size: 14px;
    color: #272b33;
    line-height: 50px;
    border-bottom: 1px solid #d3dae5;
    cursor: pointer;
  }
  .m-chat-text-outline {
    margin: 10px 0;
    font-size: 14px;
    color: #272b33;
    line-height: 30px;
  }
  .m-chat-text-problem:hover {
    color: #021f51;
  }
  .top {
    margin-bottom: 50px;

    &::after {
      content: '';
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

  .chat-content {
    width: 100%;
    height: 100%;
    overflow-y: scroll;

    &::-webkit-scrollbar {
      width: 0;
      height: 0;
      display: none;
      /* 移动端、pad 上Safari，Chrome，隐藏滚动条 */
    }

    .chat-wrapper {
      // position: relative;
      // word-break: break-all;

      .chat-friend {
        // width: calc(100% - 41px);
        margin-bottom: 20px;
        // border: 1px solid #e5e5e5;
        display: flex;
        // overflow-y: scroll;
        // box-sizing: border-box;

        .m-chat-text {
          font-weight: 400;
          font-size: 16px;
          color: #2c2c36;
          box-sizing: border-box;
          white-space: pre-wrap;
          // padding: 20px;
          // border-radius: 20px 20px 20px 5px;
          // background-color: #ffffff;
          // width: 100%;
          // background: #ffffff;
          // box-shadow: 0px 2px 12px 0px rgba(2, 31, 81, 0.1);
          // border-radius: 16px 16px 16px 16px;
          // border: 1px solid rgba(0, 0, 0, 0.1);
        }
        .info-time {
          margin-top: 20px;
          // margin: 10px 0;
          // color: #fff;
          // font-size: 14px;
          // width: 40px;
          // overflow: hidden;
          img {
            width: 27px;
            height: auto;
            // border-radius: 50%;
            // vertical-align: middle;
            // margin-right: 10px;
          }

          span:last-child {
            color: rgb(101, 104, 115);
            margin-right: 10px;
            vertical-align: middle;
          }
        }
      }

      .chat-me {
        // width: 100%;
        // float: right;
        // position: relative;
        display: flex;
        align-items: center;
        justify-content: flex-end;
        .chat-me-box {
          background: #f6f6f6;
          border-radius: 8px;
          padding: 14px 16px;
          box-sizing: border-box;
        }
        .chat-me-edit {
          width: 32px;
          min-width: 32px;
          height: 32px;
          background: #f6f6f6;
          border-radius: 8px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          img {
            width: 13px;
            height: 13px;
          }
        }
        .chat-me-box-input-focus {
          background: #f6f6f6;
          border-radius: 8px;
          border: 2px solid #6624bc;
          padding: 7px 16px !important;
        }
        .chat-me-box-input {
          width: auto;
          flex: 1;
          background: #f6f6f6;
          border-radius: 8px;
          padding: 9px 16px;
          box-sizing: border-box;
          .inputs {
            border: 0;
            line-height: 50px;
            font-size: 16px;
            width: 100%;

            &:focus {
              outline: none;
            }

            :deep(.el-input__wrapper) {
              box-shadow: none;
              background-color: #f6f6f6 !important;
              outline: none;
            }
            :deep(.el-input__inner) {
              font-family: AlibabaPuHuiTi_2_55_Regular;
              font-size: 16px;
              color: #2c2c36;
            }
          }
        }
        .temp-box {
          width: 32px;
          height: 32px;
        }

        .m-chat-text {
          font-family: AlibabaPuHuiTi_2_85_Bold;
          font-size: 16px;
          color: #2c2c36;
          line-height: 22px;
          font-weight: bold;
        }
      }
    }
  }

  .chatInput-bottom {
    position: absolute;
    bottom: 0;
    margin: 0 10px;
    width: 100%;
    padding-left: 65px;
    padding-right: 55px;
    left: 0;
    .chatInput-bottom-img {
      width: 40px;
      height: 40px;
      border-radius: 100%;
      background: #fff;
      position: absolute;
      border: 1px solid #e5e7ed;
      left: 50%;
      margin-left: -20px;
      top: -50px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      img {
        width: 20px;
      }
      @keyframes bounce {
        0%,
        100% {
          transform: translateY(0);
        }
        50% {
          transform: translateY(-2px); /* 向下移动10像素 */
        }
      }
      img.bounce {
        animation: bounce 2s ease-in-out infinite; /* 动画持续时间，缓动函数，无限循环 */
      }
    }
    // .search-tips {
    //   font-weight: 400;
    //   font-size: 14px;
    //   color: #6b7380;
    //   margin: 16px auto;
    //   text-align: left;

    //   .tips {
    //     cursor: pointer;
    //   }

    //   span {
    //     margin-right: 16px;
    //   }
    // }

    // .search-tips .tips:hover {
    //   color: #021f51;
    // }
  }

  .chatInputs {
    display: flex;
    width: 100%;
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
      background-image: url('/images/home/send.png');
      background-position: center;
      background-size: contain;
      background-repeat: no-repeat;
      cursor: pointer;
    }
  }
}
</style>
<style lang="scss">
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

@keyframes typing {
  from {
    width: 0;
  }

  to {
    width: 100%;
    border: 0;
  }

  /* 根据实际文本长度调整 */
}

@keyframes cursor-blink {
  50% {
    border-color: transparent;
    border: 0;
  }
}
.md-preview-css {
  .github-markdown-body {
    padding: 0 !important;
    margin-bottom: -10px !important;
    line-height: normal;
    ol,
    ul {
      margin-top: -10px !important;
      margin-bottom: -10px;
      li + li {
        margin-top: -10px;
        font-size: 16px !important;
      }
    }
    img {
      max-width: 50%;
    }
    table {
      display: table;
      th {
        min-width: 160px;
      }
    }
    p {
      line-height: 1.7;
      font-size: 16px !important;
      margin: 0;
    }
  }
}
</style>
