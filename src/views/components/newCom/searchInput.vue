<template>
  <div :class="{ chatInputs: true }">
    <div class="chatInputs-input">
      <el-input :disabled="inputDisabled" class="inputs" :placeholder="chatPlaceholder" v-model="inputMsg" @keydown="handleKeydown" ref="inputRef" />
    </div>
    <div v-if="!isRecognizing">
      <!-- <el-tooltip content="语音输入" placement="top">
        <img src="@/assets/images/home/icon-microphone.png" class="mr18 cursor-pointer" @click="toggleRecognition" />
      </el-tooltip> -->
      <el-tooltip v-if="!inputDisabled" content="发送" placement="top">
        <img v-if="inputMsg" src="@/assets/images/home/icon-send-active.png" class="cursor-pointer" @click="sendMsg" />
        <img v-else src="@/assets/images/home/icon-send.png" style="cursor: not-allowed;" />
      </el-tooltip>
      <el-tooltip v-if="inputDisabled" content="停止生成" placement="top">
          <img src="@/assets/images/home/icon-microphone-stop.png" class="cursor-pointer" @click="sendMsgStop" />
        </el-tooltip>
    </div>
    <!-- <div v-if="!isRecognizing && !isFocused">
      <el-tooltip content="语音输入" placement="top">
        <img src="@/assets/images/home/icon-microphone.png" class="mr18 cursor-pointer" @click="toggleRecognition" />
      </el-tooltip>
      <el-tooltip content="发送" placement="top">
        <img v-if="inputMsg" src="@/assets/images/home/icon-send-active.png" class="cursor-pointer" @click="sendMsg" />
        <img v-else src="@/assets/images/home/icon-send.png" class="cursor-pointer" @click="sendMsg" />
      </el-tooltip>
    </div> -->
    <div v-if="isRecognizing">
      <!-- 声波 -->
      <div class="audio-wave" v-if="!pauseRecognition">
        <div class="audio-wave-css audio-wave-css-active" v-for="(item, index) in barData" :key="index" :style="{ animationDelay: item.delay, height: item.height }"></div>
        <el-tooltip content="停止语音输入" placement="top">
          <img src="@/assets/images/home/icon-microphone-stop.png" class="ml12 cursor-pointer" @click="stopRecognition" />
        </el-tooltip>
      </div>
      <!-- 未监测到声音时 -->
      <div class="audio-wave" v-if="pauseRecognition">
        <div class="audio-wave-css" v-for="(item, index) in 4" :key="index"></div>
        <el-tooltip content="停止语音输入" placement="top">
          <img src="@/assets/images/home/icon-microphone-stop.png" class="ml12 cursor-pointer" @click="stopRecognition" />
        </el-tooltip>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
const props = defineProps({
  chatPlaceholder: {
    type: String,
    default: '点击输入你想查询的内容，按回车键发送',
  },
  inputDisabled: {
    type: Boolean,
    default: false,
  }
})
// 定义声波延迟数组
const barData = ref([
  { height: '4px', delay: '0.4s' },
  { height: '6px', delay: '0.3s' },
  { height: '8px', delay: '0.2s' },
  { height: '4px', delay: '0.4s' },
])
const inputMsg = ref('')
const inputRef = ref(null)
const isFocused = ref(false) // 用于跟踪焦点状态
const recognition = ref(null)
const isRecognizing = ref(false)
const pauseRecognition = ref(false) // 是否正在说话

const emit = defineEmits(['send', 'sendStop'])
const handleKeydown = (event) => {
  if (event.key === 'Enter') {
    sendMsg()
  }
}

const sendMsg = () => {
  console.log(props.inputDisabled)

  if (!props.inputDisabled && inputMsg.value) {
    emit('send', inputMsg.value)
    inputMsg.value = ''
    inputRef.value?.focus()
  }
}

const sendMsgStop = () => {
  emit('sendStop')
}

const startRecognition = () => {
  if (recognition.value) {
    recognition.value.start()
    isRecognizing.value = true
  }
}

const stopRecognition = () => {
  if (recognition.value) {
    recognition.value.stop()
    isRecognizing.value = false
  }
}

const toggleRecognition = () => {
  if (isRecognizing.value) {
    stopRecognition()
  }
  else {
    if (!recognition.value) {
      recognition.value = new (window.SpeechRecognition || window.webkitSpeechRecognition)()
      recognition.value.lang = 'cmn-Hans-CN' // 设置语言为简体中文
      recognition.value.continuous = true // 持续监听
      recognition.value.interimResults = false // 显示中间结果

      recognition.value.onresult = (event) => {
        const last = event.results.length - 1
        const speechResult = event.results[last][0].transcript
        if (speechResult == '') {
          pauseRecognition.value = true
        }
        else {
          pauseRecognition.value = false
        }
        inputMsg.value += speechResult
        inputRef.value?.focus()
      }

      recognition.value.onerror = (event) => {
        console.error('语音识别错误:', event.error)
      }
      // 当停止检测到任何声音时触发
      recognition.value.onsoundend = () => {
        console.log('soundend')
      }
      // onend结束时候触发开始，保持一直在监听，用户停止语音默认大概5s
      recognition.value.onend = function() {
        isRecognizing.value = false
        // recognition.value.start()
      }
    }
    startRecognition()
  }
}

onMounted(() => {
  inputRef.value?.$refs.input.addEventListener('focus', handleFocus)
  inputRef.value?.$refs.input.addEventListener('blur', handleBlur)
})

onBeforeUnmount(() => {
  inputRef.value?.$refs.input.removeEventListener('focus', handleFocus)
  inputRef.value?.$refs.input.removeEventListener('blur', handleBlur)
})

function handleFocus() {
  isFocused.value = true
}

function handleBlur() {
  isFocused.value = false
}
const getSendImg = () => {
  return inputMsg.value ? '@/assets/images/home/icon-send-active.png' : '@/assets/images/home/icon-send.png'
}
</script>

<style scoped lang="scss">
.chatInputs-focus {
  border: 2px solid #6624bc !important;
}
.chatInputs {
  display: flex;
  align-items: center;
  height: 56px;
  background: #ffffff;
  box-shadow: 0px 4px 16px 0px rgba(54, 120, 139, 0.13), 0px 2px 4px 0px rgba(202, 225, 232, 0.17);
  border-radius: 16px;
  border: 1px solid rgba(79, 89, 102, 0.12);
  padding: 0 24px 0 13px;
  box-sizing: border-box;
  img {
    width: 16px;
    height: 16px;
  }
  .chatInputs-input {
    flex: 1;
    .inputs {
      border: 0;
      line-height: 50px;
      font-size: 16px;
      width: 95%;

      &:focus {
        outline: none;
      }

      :deep(.el-input__wrapper) {
        box-shadow: none;
        background-color: #fff !important;
        outline: none;
      }
      :deep(.el-input__inner) {
        font-family: AlibabaPuHuiTi_2_55_Regular;
        font-size: 16px;
        color: #2c2c36;
      }
    }
  }
  /* 声波效果 */
  .audio-wave {
    display: flex;
    align-items: center;
    .audio-wave-css {
      background-color: #6624bc;
      width: 2px;
      height: 4px;
      margin: 0 1px;
      border-radius: 5px;
      display: inline-block;
      border: none;
      // animation-play-state: paused;
    }
    .audio-wave-css-active {
      animation: wave 0.2s ease-in-out;
      animation-iteration-count: infinite;
      animation-direction: alternate;
    }
    /*  声波动画  */
    @keyframes wave {
      from {
        transform: scaleY(1);
      }
      to {
        transform: scaleY(2);
      }
    }
  }
}
</style>
