<template>
  <div class="chat-window">
    <div class="botoom">
      <div class="chat-content chat-content-box" ref="chatContent">
        <div class="chat-wrapper" v-for="(item, index) in parentProp" :key="item.id">
          <div class="chat-friend" v-if="item.type !== 'user'">
            <div class="info-time">
              <img :src="item.headImg || '/images/home/aiimage.png'" alt="" />
            </div>

            <div style="width: calc(100% - 40px)">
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
                <div v-if="index === parentProp.length - 1">
                  <v-md-preview class="md-preview-css" :text="agentText || item.content"></v-md-preview>
                  <el-tooltip class="box-item" effect="light" content="复制" placement="right">
                    <div class="copy-icon-box" v-if="!agentStatusRunning">
                      <el-icon :size="14" color="#272b33" v-if="item.content" @click="copyTextToClipboard(item.content)"><CopyDocument /></el-icon>
                    </div>
                  </el-tooltip>
                </div>
                <div v-else>
                  <v-md-preview class="md-preview-css" :text="item.content"></v-md-preview>
                  <el-tooltip class="box-item" effect="light" content="复制" placement="right">
                    <div class="copy-icon-box">
                      <el-icon :size="14" color="#272b33" v-if="item.content" @click="copyTextToClipboard(item.content)"><CopyDocument /></el-icon>
                    </div>
                  </el-tooltip>
                </div>
                <!-- <span v-if="index === parentProp.length - 1" v-html="markdown.render(agentText || item.content)" class="m-chat-text-span"></span>
                <span class="m-chat-text-span" v-else v-html="markdown.render(item.content)"></span> -->
                <!-- <div v-if="index === parentProp.length - 1 && !agentStatusRunning" class="loading-box">
                  <el-tooltip class="box-item" effect="light" content="复制" placement="right">
                    <div class="copy-icon-box">
                      <el-icon :size="14" color="#272b33" v-if="item.content" @click="copyTextToClipboard(item.content)"><CopyDocument /></el-icon>
                    </div>
                  </el-tooltip>
                </div> -->
              </div>
              <!-- 查询到的知识点并总结： -->
              <div style="width: 100%">
                <Typewriter v-if="item.messageJson || item.ref" :messageJson="item.messageJson || item.ref" :changeChatList="changeChatList" />
              </div>
            </div>
            <div></div>
          </div>
          <div class="chat-me" v-else>
            <div class="info-time">
              <img :src="item.headImg || '/images/home/headportrait.png'" alt="" />
            </div>

            <!-- <div class="m-chat-text" v-if="item.chatType == 0" v-html="item.msg || item.content"></div>
            <div class="info-time" v-if="typing && parentProp.length == (index + 1)">
              <img src="https://statics.moonshot.cn/kimi-chat/static/loading.74ff2bd1.apng" width="30px" height="30px" />
            </div> -->
            <div class="m-chat-text" v-html="item.msg || item.content"></div>
            <div class="info-time" v-if="typing && parentProp.length == index + 2">
              <img src="https://statics.moonshot.cn/kimi-chat/static/loading.74ff2bd1.apng" width="30px" height="30px" />
            </div>
            <!-- <div class="chat-img" v-if="item.chatType == 1">
              <img :src="item.msg || item.content" alt="表情" v-if="item.extend.imgType == 1" style="width: 100px; height: 100px" />
              <el-image style="max-width: 300px; border-radius: 10px" :src="item.msg || item.content"
                :preview-src-list="srcImgList" v-else>
              </el-image>
            </div> -->
            <!--
            <div class="chat-img">
              <img :src="item.msg || item.content" alt="表情" style="width: 100px; height: 100px" />
              <el-image style="max-width: 300px; border-radius: 10px" :src="item.msg || item.content"
                :preview-src-list="srcImgList" >
              </el-image>
            </div> -->
          </div>
        </div>
      </div>
      <div class="chatInput-bottom">
        <div class="chatInput-bottom-img" v-if="bottomBtn" @click="scrollBottom">
          <img class="bounce" src="/images/bottom.png" alt="" />
        </div>
        <div class="search-tips" v-if="tip">
          <span>试试输入：</span>

          <span class="tips" v-for="(item, index) in randomTips" :key="index" @click="c_search_tips(item)">{{ item.question }}</span>
        </div>
        <div class="chatInputs" v-if="isInput">
          <div class="chatInputs-input">
            <el-input class="inputs" :placeholder="chatPlaceholder" v-model="inputMsg" @keydown="handleKeydown" ref="inputRef" v-if="!isSlot" />
            <slot></slot>
          </div>
          <div class="send-btn" @click="sendMsg"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import message from '@/utils/message'
import MarkdownIt from 'markdown-it'
const markdown = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true,
})
import { ref, onMounted, watch, nextTick, computed, defineEmits } from 'vue'
import { animation } from '../../../utils/util'
import Typewriter from './Typewriter.vue'
import { tipsList } from '@/utils/aiTips'
const props = defineProps({
  parentProp: Array,
  sendAgent: Function,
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
})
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
// watch(
//   () => props.parentProp,
//   (newValue) => {
//     // 当 agentText 变化时，formattedAgentText 会自动更新
//     console.log("在这触发的parentProp");
//     if (newValue) {
//       scrollBottom();
//     }
//   }
// );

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
  nextTick(() => {
    inputRef.value.focus()
  })

  chatContent.value.addEventListener('scroll', handleScroll)
})

// 组件卸载时移除滚动监听
watch(chatContent, (newVal, oldVal) => {
  if (oldVal) {
    oldVal.removeEventListener('scroll', handleScroll)
  }
  if (newVal) {
    newVal.addEventListener('scroll', handleScroll)
  }
})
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

const changeChatList = (val) => {
  // console.log(val, "changeChatList");
  props.toChatList(val)
}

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
  console.log('在这触发的sendMsg')

  scrollBottom()
  inputMsg.value = ''
  props.changeTyping(true)
}

const scrollBottom = () => {
  console.log('在这触发的。。。。。')

  nextTick(() => {
    const scrollDom = ref(null)
    scrollDom.value = document.querySelector('.chat-content-box')

    animation(scrollDom.value, scrollDom.value.scrollHeight - scrollDom.value.offsetHeight)
    bottomBtn.value = false
  })
}

// 判断滚动条是否在底部
const handleScroll = () => {
  const container = chatContent.value
  // 判断滚动条是否在底部
  // console.log(
  //   '滚动条',
  //   container.scrollHeight,
  //   container.scrollTop,
  //   container.clientHeight
  // )

  if (container.scrollHeight - container.scrollTop <= container.clientHeight + 20 || container.scrollHeight - container.scrollTop <= container.clientHeight - 20) {
    bottomBtn.value = false
    // console.log('滚动条在底部')
  }
  else {
    bottomBtn.value = true
    // console.log('滚动条不在底部')
    //   container.scrollTop = container.scrollHeight +50
    //     console.log(
    //   "滚动条111",
    //   container.scrollHeight,
    //   container.scrollTop,
    //   container.clientHeight
    // );
  }
}
const handleGent = (q) => {
  props.sendAgent(q)
  console.log('在这触发的handleGent')
  scrollBottom()
}
const copyTextToClipboard = (text) => {
  navigator.clipboard
    .writeText(text)
    .then(() => {
      message.success('文本已复制到剪贴板')
    })
    .catch((err) => {
      message.error('无法复制文本: ', err)
    })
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
  .copy-icon-box {
    width: 26px;
    height: 26px;
    text-align: center;
    line-height: 26px;
    border-radius: 6px;
    border: 1px solid #d3dae5;
    cursor: pointer;
  }
  .m-chat-text-topCont {
    font-size: 16px;
    padding: 12px;
    .agent-tips {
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

  .botoom {
    width: 100%;
    height: 100%;
    border-radius: 20px;
    padding: 20px;
    box-sizing: border-box;
    position: relative;

    .chat-content {
      width: 100%;
      height: 85%;
      overflow-y: scroll;
      padding: 20px;
      box-sizing: border-box;
      margin-bottom: 200px;

      &::-webkit-scrollbar {
        width: 0;
        /* Safari,Chrome 隐藏滚动条 */
        height: 0;
        /* Safari,Chrome 隐藏滚动条 */
        display: none;
        /* 移动端、pad 上Safari，Chrome，隐藏滚动条 */
      }

      .chat-wrapper {
        position: relative;
        word-break: break-all;

        .chat-friend {
          width: 100%;
          float: left;
          margin-bottom: 20px;
          display: flex;
          overflow-y: scroll;
          box-sizing: border-box;

          .m-chat-text {
            box-sizing: border-box;
            white-space: pre-wrap;
            padding: 20px;
            border-radius: 20px 20px 20px 5px;
            background-color: #ffffff;
            font-weight: 400;
            font-size: 16px;
            color: #272b33;
            width: 100%;
            background: #ffffff;
            box-shadow: 0px 2px 12px 0px rgba(2, 31, 81, 0.1);
            border-radius: 16px 16px 16px 16px;
            border: 1px solid #d3dae5;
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
            width: 40px;
            // overflow: hidden;
            img {
              width: 30px;
              height: 30px;
              border-radius: 50%;
              vertical-align: middle;
              margin-right: 10px;
            }

            span:last-child {
              color: rgb(101, 104, 115);
              margin-right: 10px;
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
          align-items: center;

          .m-chat-text {
            white-space: pre-wrap;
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
              margin-right: 10px;
            }

            .m-chat-text-span {
              line-height: 30px;
            }

            .m-chat-text-span:first-child {
              color: rgb(101, 104, 115);
              margin-right: 10px;
              vertical-align: middle;
            }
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
}
</style>
<style lang="less">
// v-html渲染样式处理
// .m-chat-text-span {
//   line-height: 1.6;
// }
// .m-chat-text-span img {
//   width: 50%;
// }
// // 表格样式
// .m-chat-text-span table th,
// .m-chat-text-span table td {
//   padding: 6px 13px;
//   border: 1px solid #dfe2e5;
// }
// .m-chat-text-span table tr:nth-child(2n) {
//   background-color: #f6f8fa;
// }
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
      li+li{
      margin-top: -10px;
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
      font-size: 16px;
      margin: 0;
    }
  }
}
</style>
