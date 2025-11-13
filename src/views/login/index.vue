<template>
  <div class="login-container">
    <div class="container-left">
      <div class="text-item">
        <!-- 登录 
        <span class="text-item-span1">Have an account? </span>
        <span class="text-item-login">Login Here</span>
        -->
      </div>
      <div class="text-item mtop20">
        <span class="text-item-create">快速登录 </span>
      </div>
      <div class="text-item mtop20">
        <span class="text-item-span1">注册后即可上传说明书，构建智能体. </span>
      </div>
      <div class="middle-btn flex-center" style="cursor: pointer;" @click="toRegister()">快速注册</div>
      <div class="or-line flex-center">
        <div class="or-line-item"></div>
        <div class="or-text">已有账号请登录</div>
        <div class="or-line-item"></div>
      </div>
      <el-form label-position="top" label-width="auto" :model="loginForm" :rules="loginRules" ref="loginFormRef" style="max-width: 407px">
        <el-form-item label="账号" prop="username">
          <el-input v-model="loginForm.username" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input type="password" v-model="loginForm.password" show-password />
        </el-form-item>
        <el-form-item prop="code">
          <div class="code-group">
            <div class="code-group-input">
              <el-input
                type="text"
                v-model="loginForm.code"
                placeholder="请输入验证码"
                :prefix-icon="Message"
                @keyup.enter="handleLogin"
              ></el-input>
            </div>
            <img
              :src="`data:image/jpeg;base64,${codeUrl}`"
              alt=""
              @click="getCode"
            />
          </div>
        </el-form-item>

        <!-- 隐私条款 -->
        <!-- 
        <el-form-item label="">
          <div class="form-bottom flex-center">
            <el-checkbox v-model="checked1" label="" size="large" style="transform: scale(1.2);"/>
            <span class="form-bottom-text"
              >Creating an account means you’re okay with our <span class="form-bottom-text2">Terms of Service</span>,
              Privacy Policy, and our default <span class="form-bottom-text2">Notification Setttings.</span></span
            >
          </div>
        </el-form-item>
        -->
        <el-form-item>
          <el-button type="primary" class="form-btn" @click="handleLogin">登录</el-button>
        </el-form-item>
      </el-form>
    </div>
    <div class="container-right flex-center">
      <div class="container-right-main">
        <div class="right-main-top">云训智能体平台</div>
        <div class="right-main-title mtop24">由说明书而来的智能体</div>
        <div class="right-main-sub mtop24">小白也能构建智能体,只需上传企业的说明书,让AI懂产品,会营销.</div>
        <div class="right-main-card flex-center">
          <div class="main-card-left"></div>
          <div class="main-card-right">
            <div class="main-card-right_title">用户声音</div>
            <div class="main-card-right_title2 mtop24 flex-start">
              客户小王
              <div class="main-title2-line"></div>
              <el-rate v-model="rate1" disabled />
            </div>
            <div class="main-card-right_content">
              起初我也有些怀疑，心想——又是一个营销话术。但这款智能体并非仅仅涉及营销，它的功能和应用场景远不止于此。它的名称再贴切不过了，是真正懂产品的智能体。
            </div>

            <div class="main-card-right_title2 mtop24 flex-start">
              客户刘总
              <div class="main-title2-line"></div>
              <el-rate v-model="rate2" allow-half disabled />
            </div>
            <div class="main-card-right_content">
              很棒的平台，教会了我如何使用智能体，跟上AI时代。这里不仅仅是数字和公式。它更多地是关于来自不同背景的多样化产品的驱动与构建。
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { User, Lock } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import request from '@/utils/request'
import { useUserStore } from '@/store/user'
import { useRouter } from 'vue-router'

const router = useRouter()
const userStore = useUserStore()
const loginFormRef = ref(null)
const codeUrl = ref(null)
const loginForm = ref({
  username: '',
  password: '',
})
const uuid = ref(null)

const checked1 = ref(false);
const rate1 = ref(5)
const rate2 = ref(4.5)

const loginRules = ref({
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 5, message: '密码长度不能少于5位', trigger: 'blur' }
  ],
  code: [{ required: true, message: '请输入验证码', trigger: 'blur' }],
})

// 登录函数
const handleLogin = async () => {
  
  /* 
  if (!checked1.value) {
    ElMessage.error('请勾选阅读须知')
    return;
  }
  */

  try {
    // 触发表单验证
    const isFormValid = await loginFormRef.value.validate()
    if (!isFormValid) {
      ElMessage.error('表单验证失败，请检查输入')
      return
    }
    // 调用 store 中的 login action 进行登录
    const data = await userStore.login({
      ...loginForm.value,
      uuid: uuid.value,
    })
    if (data.code == 200) {
      userStore.saveState()
      router.push('/knowledgeBase')
    }

    // 处理登录成功的逻辑
  }
  catch (error) {
    // 处理登录失败的逻辑
    getCode()
    console.error('Login error:', error)
  }
}

const toRegister = () => {
  router.push('/register')
}

const handleFetchAccount = () => {
  window.open('https://y539gnu19k.feishu.cn/share/base/form/shrcn8arSwJayOZbEEpC6TxeoDe', '_blank')
  // 这里添加获取账号逻辑
  // ElMessage.success("账号已发送到您的邮箱");
}
async function getCode() {
  const response = await request.get('/captchaImage')
  if (response.code == 200) {
    console.log(response)
    codeUrl.value = response.img
    uuid.value = response.uuid
  }
}
onMounted(async () => {
  getCode()
})
</script>

<style scoped lang="less">
::v-deep .el-form-item--label-top .el-form-item__label {
  font-weight: 600;
  font-size: 14px;
  color: #333333;
}
// ::v-deep.el-checkbox.el-checkbox--large .el-checkbox__inner {
//   width: 24px; /* 调整实际的勾选区域大小 */
//   height: 24px;
// }
// ::v-deep.el-checkbox__input.is-checked .el-checkbox__inner:after {
//   width: 16px;
//   height: 16px;
// }
::v-deep .el-input {
  height: 40px;
}
::v-deep .el-input__wrapper {
  background: #f6f6f6;
  input {
    color: #333;
    opacity: 0.48;
    font-size: 14px;
  }
}
.login-container {
  width: 100vw;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  .container-left {
    width: 45%;
    height: 100%;
    background-color: #fff;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    .text-item {
      width: 407px;
      text-align: left;
      .text-item-span1 {
        font-size: 14px;
        color: #333;
        opacity: 0.48;
      }
      .text-item-login {
        font-size: 14px;
        color: #012e40;
      }
      .text-item-create {
        font-weight: 700;
        font-size: 36px;
        color: #333333;
      }
    }
    .middle-btn {
      width: 407px;
      height: 54px;
      margin-top: 40px;
      background: #ffffff;
      border-radius: 10px 10px 10px 10px;
      border: 1px solid rgba(1, 46, 64, 0.5);
      font-weight: 500;
      font-size: 18px;
      color: #333333;
    }
    .or-line {
      margin-top: 36px;
      width: 407px;
      .or-line-item {
        width: 130px;
        height: 1px;
        border-bottom: 1px solid #c4c4c4;
        opacity: 0.64;
      }
      .or-text {
        font-size: 14px;
        color: #333333;
        padding: 0 23px;
      }
    }
    .form-bottom {
      align-items: flex-start;
      .form-bottom-text {
        font-size: 14px;
        color: rgba(51, 51, 51, 0.48);
        line-height: 20px;
      }
      .form-bottom-text2 {
        color: #012e40;
      }
    }
    .form-btn {
      width: 407px;
      height: 54px;
      background: #012e40;
      border-radius: 10px 10px 10px 10px;
      font-weight: 600;
      font-size: 18px;
      color: #ffffff;
    }
    .code-group {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
  }
  .container-right {
    width: 55%;
    height: 100%;
    background: linear-gradient(138deg, #012e40 0%, #4e6d79 47%, #163542 95%, #163542 100%);
  }
}
.mtop80 {
  margin-top: 80px;
}
.mtop20 {
  margin-top: 20px;
}
.mtop24 {
  margin-top: 24px;
}
.container-right-main {
  width: 770px;
  .right-main-top {
    width: 100%;
    text-align: right;
    font-weight: 600;
    font-size: 24px;
    color: #ffffff;
    line-height: 24px;
  }
  .right-main-title {
    font-weight: 700;
    font-size: 36px;
    color: #ffffff;
    line-height: 36px;
  }
  .right-main-sub {
    font-weight: 400;
    font-size: 14px;
    color: #ffffff;
    line-height: 14px;
  }
  .right-main-card {
    margin-top: 42px;
    .main-card-left {
      width: 269px;
      height: 410px;
      background-image: url('../../assets/images/login/aibook.png');
      background-size: 100% 100%;
    }
    .main-card-right {
      margin-left: 42px;
      width: 282px;
    }
    .main-card-right_title {
      font-weight: 600;
      font-size: 18px;
      color: #ffffff;
      line-height: 18px;
    }
    .main-card-right_title2 {
      font-weight: 400;
      font-size: 16px;
      color: #ffffff;
      line-height: 16px;
    }
    .main-card-right_content {
      font-weight: 400;
      font-size: 14px;
      color: #ffffff;
      line-height: 24px;
      margin-top: 16px;
    }
    .main-title2-line {
      width: 20px;
      height: 1px;
      border-bottom: 1px solid #fff;
      margin-left: 12px;
      margin-right: 6px;
    }
  }
}
</style>
