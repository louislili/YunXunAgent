<template>
  <div class="chat-window">
    <div class="botoom">
      <div class="chat-content-box" id="chat-content-box" ref="chatContent" @scroll="handleScroll" v-if="reportRecords.length">
        <div class="chat-wrapper" v-for="(item, index) in reportRecords" :key="item.id">
          <!-- 我的提问 -->
          <div class="chat-me" v-if="item.role === 'user'">
            <div class="info-time">
              <img :src="'/images/home/headportrait.png'" alt="" />
            </div>

            <!-- 提问内容 -->
            <div class="chat-text" v-if="item.type == 'content'" v-html="item.content"></div>
          </div>

          <!-- 回答部分 begin-->
          <div class="chat-friend" v-if="item.role === 'system'">
            <!-- 头像 -->
            <div class="info-time">
              <img :src="'/images/home/aiimage.png'" alt="" />
            </div>

            <div class="chat-text" v-if="item.type == 'content'" v-html="item.content"></div>

            <!--
            <div class="maskModel">
              <img
                src="/images/loading.gif"
                alt=""
                width="200"
                height="200"
              />
            </div>
            -->
          </div>

          <div class="chat-friend" v-if="item.role === 'assistant'">
            <!-- 头像 -->
            <div class="info-time">
              <img :src="'/images/home/aiimage.png'" alt="" />
            </div>

            <template v-if="item.type === 'content'">
              <div class="chat-text" v-if="item.type == 'content'" v-html="item.content"></div>
            </template>

            <template v-if="item.type === 'pic'">
              <div class="chat-ppt">
                <el-image style="width: 50%" :src="item.filePath" :zoom-rate="1.2" :max-scale="7" :min-scale="0.2" :preview-src-list="[item.filePath]" :initial-index="4" fit="cover" />
              </div>
            </template>

            <template v-if="item.type === 'ppt'">
              <div class="chat-text">
                <div class="ppt-box">
                  <div v-html="item.content"></div>
                  <ExportChatpptTemplatePPTX :recordItem="item" style="height: 32px" />
                </div>
              </div>
            </template>

            <template v-if="item.type === 'ps' && item.parentSourceList.length > 0">
              <div class="chat-text">
                <div v-if="item.showMore === false">
                  <div class="source-list-css" v-for="(it, idx) in item.parentSourceList" :key="idx">
                    <div class="source-title" v-if="it.showMore">{{ it.sourceTitle }}</div>
                    <div v-for="(it, idx) in it.data" :key="idx">
                      <div class="source-data" v-if="it.showMore">
                        <div>✦ 来源{{ idx + 1 }}：</div>
                        <div class="source-data-title" @click="goLink(it.url)">{{ it.title }}</div>
                        <div>【{{ it.search_source }}】</div>
                      </div>
                    </div>
                  </div>
                </div>
                <div v-else-if="item.showMore === true">
                  <div class="source-list-css" v-for="(item, index) in item.parentSourceList" :key="index">
                    <div class="source-title">{{ item.sourceTitle }}</div>
                    <div v-for="(it, idx) in item.data" :key="idx">
                      <div class="source-data">
                        <div>✦ 来源{{ idx + 1 }}：</div>
                        <div class="source-data-title" @click="goLink(it.url)">{{ it.title }}</div>
                        <div>【{{ it.search_source }}】</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="dataSources-type-btn">
                  <div class="flex-center" v-if="item.showMore === false" @click="changeShowMore(true, index)">
                    展开<el-icon style="margin-left: 6px"><ArrowDown /></el-icon>
                  </div>
                  <div v-if="item.showMore === true" @click="changeShowMore(false, index)">
                    收起<el-icon style="margin-left: 6px"><ArrowUp /></el-icon>
                  </div>
                </div>
              </div>
            </template>

            <!-- 时间 -->
            <!--
            <div class="m-chat-text-topCont">
              <div class="agent-tips">
                <div class="loading-dot"></div>
                <div>{{ item.createTime }}</div>
              </div>
            </div>
            -->
          </div>
          <!-- 回答部分 end -->
        </div>
        <!-- chat-wrapper -->
      </div>
      <div class="chatInput-bottom-img" v-if="bottomBtn" @click="scrollBottom">
        <img class="bounce" src="/images/bottom.png" alt="" />
      </div>
      <div class="chatInput-bottom">
        <div class="chatInputs">
          <div class="chatInputs-input">
            <el-autocomplete
              class="inputs"
              ref="inputRef" 
              v-model="inputMsg"
              :placeholder="reportPlaceholder"
              :fetch-suggestions="fetchPromptSuggestions"
              @select="suggestionSelect"
              @keydown="handleKeydown"
              clearable/>
          </div>
          <el-button :class="{ 'send-btn': true, 'send-btn-disabled': sendDisabled }" @click="sendMsg" :disabled="sendDisabled">
            <img src="/images/home/send-icon.png" class="send-img" />
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { animation, isEmpty, containsChinese } from '../../../utils/util'
import request from '@/utils/request'
import { ElMessage } from 'element-plus'
import ExportChatpptTemplatePPTX from './ExportChatpptTemplatePPTX.vue'

const props = defineProps({
  isppt: Boolean,
  currentTemplateId: Number,
  recordsLengthChange: Function,
})
const bottomBtn = ref(false)
const inputRef = ref(null)
const inputMsg = ref('')
const sendDisabled = ref(false)

const fetchLoading = ref(false)
const pageNum = ref(1)
const pageSize = ref(12)
// 当前模板的对话记录
const reportRecords = ref([])
const please_wait_record_id = -9999

// 提示语
const promptPlaceholderValues = {
  1: '请输入汽车制造商，<br>例如：小鹏。',
  2: '请在汽车制造商下面输入软件公司的名称，<br>例如：XXX有限公司。',
  3: '请输入软件公司的名称，<br>例如：THUNDERSOFT。',
  4: '请输入车型，<br>例如：AITO M5。',
  5: '请输入汽车制造商和车展的名称，<br>例如：比亚迪 广州车展。'
}
const reportPlaceholder = ref('')

// 查询输入框提示词
const fetchPromptSuggestions = async (keyword, cb) => {
  let sugguestions = []
  if (!isEmpty(keyword)) {
    const fetchRes = await request.post(
      '/report/qaList?pageNum=1&pageSize=12', 
      { 
        templateId: props.currentTemplateId,
        keyword: keyword
      })

    if (fetchRes.code === 200 && fetchRes.data) {
      sugguestions = fetchRes.data.map((item, index) => {
        
        return {
          value: item.cn_name + ' | ' + item.en_name,
          keyword: keyword,
          en_name: item.en_name,
          cn_name: item.cn_name,
          id: index
        }
      }) || []
    }
  }
  cb(sugguestions)
}
// 选中某个提示词
const suggestionSelect = item => {
  if (item) {
    const keyword = item.keyword
    // console.log('suggestionSelect',item)

    // 默认英文
    let val = item.en_name
    // 如果用户输入包含中文，而且中文提示非空
    if (containsChinese(keyword) && !isEmpty(item.cn_name)) {
      val = item.cn_name
    }
    inputMsg.value = val
  }
}


function handleKeydown(event) {
  if (event.keyCode === 13) {
    // 回车键的键盘码是13
    sendMsg()
  }
}

// 定时器ID
let recordsInterval
// 是否查询到新记录
let newRecordsCount = 0

// append 单条信息
const appendMessage = (msg) => {
  if (isEmpty(msg) || isEmpty(msg.id)) {
    return
  }

  if (!existRecordMessageOnPage(msg)) {
    // console.log('新增消息--------')
    reportRecords.value.push(msg)
    // console.log(reportRecords.value)
    newRecordsCount++
  }
}

// 判断页面record是否存在某条message
const existRecordMessageOnPage = (msg) => {
  const existsRecords = reportRecords.value
  const existIds = []

  if (null != existsRecords && existsRecords.length > 0) {
    existsRecords.forEach((r) => {
      existIds.push(r.id)
    })
  }

  if (existIds.includes(msg.id)) {
    return true
  }
  return false
}

// 滚动
const handleScroll = (event) => {
  const { scrollTop, scrollHeight, clientHeight } = event.target

  // 控制跳转到底部按钮
  if (scrollHeight - scrollTop <= clientHeight + 20 || scrollHeight - scrollTop <= clientHeight - 20) {
    bottomBtn.value = false
  }
  else {
    bottomBtn.value = true
  }

  if (scrollTop <= 5 && !fetchLoading.value) {
    pageNum.value++
    fetchRecords(props.currentTemplateId).then((res) => {
      if (res.code === 200) {
        if (res.rows && res.rows.length > 0) {
          res.rows.reverse().forEach((row) => {
            if (!existRecordMessageOnPage(row)) {
              // console.log('UNSHIFT row', row)
              reportRecords.value.unshift(row)
            }
          })
        }
      }
    })
  }
}

// 查询records更新界面
const selectRecordDataUpdate = async (templateId) => {
  pageNum.value = 1
  fetchRecords(templateId).then((recordsRes) => {
    if (recordsRes.code === 200) {
      if (recordsRes.rows) {
        recordsRes.rows.forEach((msg) => {
          appendMessage(msg)
        })
        scrollBottom()
      }
    }
  })
}

// 初始化当前模板的对话记录
async function initCurrTemplateRecords(templateId) {
  pageNum.value = 1
  fetchRecords(templateId).then((response) => {
    if (response.code === 200) {
      if (response.rows && response.rows.length > 0) {
        response.rows.forEach((record) => {
          // console.log('APPEND record', record)
          reportRecords.value.push(record)
        })
      }
      // 等数据更新到界面后，再滚动到底部
      setTimeout(() => {
        scrollBottom()
      }, 500)
    }
  })
}

async function fetchRecords(templateId) {
  fetchLoading.value = true
  const res = await request.post(`/report/records?pageNum=${pageNum.value}&pageSize=${pageSize.value}`, { templateId: templateId })
  fetchLoading.value = false
  return res
}

// 检查是否存在正在执行的ppt生成任务
async function generateStatusCheck(templateId) {
  const resp = await request.post('/report/generateStatus', { templateId: templateId })
  return resp
}
const sendMsg = () => {
  const templateId = props.currentTemplateId
  if (inputMsg.value == '' || inputMsg.value == null) {
    return
  }

  recordsInterval = setInterval(() => {
    if (newRecordsCount > 0 && recordsInterval) {
      newRecordsCount = 0
      sendDisabled.value = false

      // 移除 '请稍后' msg
      const index = reportRecords.value.findIndex((r) => r.id == please_wait_record_id)
      if (index !== -1) {
        reportRecords.value.splice(index, 1)
      }

      // 停止interval
      clearInterval(recordsInterval)
    }
    selectRecordDataUpdate(templateId)
  }, 3000)

  generateStatusCheck(templateId).then((checkRes) => {
    console.log('checkRes', checkRes)
    if (checkRes.code === 200) {
      if (checkRes?.data === 'noTask') {
        sendDisabled.value = true

        // 没有正在执行的任务则可以发起新的任务
        request
          .post('/report/generate', {
            chooseValue: inputMsg.value,
            templateId: templateId,
          })
          .then((res) => {
            console.log('generate res', res)
            if (res.code === 200) {
              if (res.data) {
                reportRecords.value = reportRecords.value.concat(res.data)

                scrollBottom()
                inputMsg.value = ''
              }
            }
          })
      }
      else {
        ElMessage.error('当前任务正在执行中')
      }
    }
  })
}

onMounted(() => {
  // console.log('onMounted---')
  // initCurrTemplateRecords(props.currentTemplateId)
  nextTick(() => {
    // inputRef.value.focus()
  })
})
onUnmounted(() => {
  if (recordsInterval) {
    clearInterval(recordsInterval)
  }
})

const scrollBottom = () => {
  nextTick(() => {
    const scrollDom = ref(null)
    scrollDom.value = document.querySelector('.chat-content-box')
    if (scrollDom.value) {
      // scrollDom.value.scrollTop = scrollDom.value.scrollHeight - scrollDom.value.clientHeight

      console.log('scrollDom.value.scrollHeight', scrollDom.value.scrollTop, scrollDom.value.scrollHeight, scrollDom.value.clientHeight)

      animation(scrollDom.value, scrollDom.value.scrollHeight - scrollDom.value.offsetHeight)
    }
  })
}

const goLink = (link) => {
  window.open(link)
}

// 模板id发生变化
watch(
  () => props.currentTemplateId,
  (newValue, oldValue) => {
    console.log(`currentTemplateId changed from ${oldValue} to ${newValue}`)
    if (newValue) {
      reportPlaceholder.value = promptPlaceholderValues[newValue].replace(/<br>/g, '') || '请输入要分析的对象'
      bottomBtn.value = false
      reportRecords.value = []
      reportRecords.value.length = 0
      initCurrTemplateRecords(newValue)
    }
  }
)

// 添加展开收起判断字段
watch(
  () => reportRecords.value,
  (val) => {
    if (val) {
      props.recordsLengthChange(val.length)

      val.forEach((item) => {
        if (item.type === 'ps' && item.parentSourceList.length > 0) {
          item.showMore = item.showMore ? item.showMore : false
          let showIndex = 0
          item.parentSourceList.forEach((it) => {
            if (showIndex <= 2) {
              it.showMore = true
            }
            else {
              it.showMore = false
            }
            it.data.forEach((i) => {
              showIndex++
              if (showIndex <= 2) {
                i.showMore = true
              }
              else {
                i.showMore = false
              }
            })
          })
        }
      })
    }
  },
  { immediate: true, deep: true }
)
const changeShowMore = (show, index) => {
  reportRecords.value[index].showMore = show
}
</script>

<style lang="scss" scoped>
.chat-window {
  width: 100%;
  height: calc(100% - 84px);
  position: relative;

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
    .chat-content-box {
      width: 100%;
      height: calc(100% - 70px);
      overflow-y: scroll;
      padding: 20px;
      box-sizing: border-box;
      padding-top: 0px;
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
    .chatInput-bottom-img {
      width: 40px;
      height: 40px;
      border-radius: 100%;
      background: #fff;
      position: relative;
      border: 1px solid #e5e7ed;
      left: 50%;
      margin-left: -20px;
      top: -20px;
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
    .chatInput-bottom {
      position: absolute;
      bottom: 0;
      margin: 0 10px;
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
      .send-btn-disabled {
        background-image: linear-gradient(to bottom, #afb1b4, #878788) !important;
      }
      .send-btn {
        width: 56px;
        height: 40px;
        border: 0 !important; /* 设置边框为透明 */
        cursor: pointer;
        border-radius: 20px;
        background-image: linear-gradient(to bottom, #409eff, #4378ff);
        .send-img {
          width: 24px;
          height: 24px;
          background-image: url('/images/home/send-icon.png');
          background-position: center;
          background-size: contain;
          background-repeat: no-repeat;
        }
      }
    }
  }
}
.percentage {
  margin: 180px auto;
  width: 70%;
  line-height: 30px;

  span {
    color: #fff;
  }
}
@keyframes fadeInOut {
  0% {
    opacity: 1;
  }
  33.333% {
    opacity: 0;
  }
  66.666% {
    opacity: 0;
  }
  100% {
    opacity: 1;
  }
}
.source-list-css {
  .source-title {
    font-size: 16px;
    padding: 10px 0;
  }
  .source-data {
    padding: 10px;
    display: flex;
    align-items: center;
    .source-data-title {
      max-width: 500px;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      cursor: pointer;
      color: #409eff;
    }
  }
}
.dataSources-type-btn {
  margin-top: 10px;
  .flex-center {
    display: flex;
    align-items: center;
  }
}
.ppt-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>
<style lang="less">
.percentage {
  span {
    color: #fff !important;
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
    animation: typing 3s steps(26, end), cursor-blink 0.5s step-end infinite alternate;
    animation-fill-mode: forwards; /* 保留动画最后一帧的样式 */
    white-space: pre-wrap; /* 保持空白符和换行符，允许在空白符处换行 */
    word-wrap: break-word; /* 允许在单词内换行 */
    overflow-wrap: break-word; /* 允许在单词内换行 */
    margin: 0; /* 去掉p标签的默认外边距 */
    font-family: 'Microsoft Yahei'; /* 设置字体 */
    color: #333; /* 设置字体颜色 */
    height: auto; /* 让高度自适应内容 */
    line-height: 1.5; /* 设置合适的行高，防止文字被截断 */
  }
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
