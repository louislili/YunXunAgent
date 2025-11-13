<template>
  <div class="login-container">
    <div class="logo">
      <!-- 替换为你的Logo图片路径 -->
      <img src="/images/login-logo.png" alt="Logo" />
    </div>
    <div class="login-form-container">
      <div class="tit">欢迎登录</div>
      <div class="tit">AI说明书AIGC平台</div>
      <div class="txt">AI说明书应用平台</div>

      <el-form
        :model="loginForm"
        :rules="loginRules"
        ref="loginFormRef"
        label-width="0"
      >
        <el-form-item prop="username">
          <el-input
            v-model="loginForm.username"
            placeholder="请输入账号"
            :prefix-icon="User"
          ></el-input>
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            type="password"
            v-model="loginForm.password"
            placeholder="请输入密码"
            :prefix-icon="Lock"
          ></el-input>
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
        <el-form-item>
          <div class="btn-group">
            <div>
              <el-button type="primary" @click="handleLogin">登录</el-button>
            </div>
            <div>
              <el-button link @click="handleFetchAccount">获取账号</el-button>
            </div>
          </div>
        </el-form-item>
      </el-form>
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
      router.push('/')
    }

    // 处理登录成功的逻辑
  }
  catch (error) {
    // 处理登录失败的逻辑
    getCode()
    console.error('Login error:', error)
  }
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
.code-group {
  display: flex;
  align-items: center; /* 垂直居中 */
  justify-content: center; /* 水平居中 */
  width: 550px;
  gap: 20px;

  .code-group-input {
    flex: 1;
  }
  img {
    display: grid;
    place-items: center;
    width: auto;
    height: 50px;
  }
}
.login-container {
  position: relative;
  width: 100%;
  height: 100%;
  background-image: url("/images/login-bg.png");
  background-size: cover;
  background-position: center;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding-right: 6vw;
  // justify-content: center;
  // align-items: center;
}

.background-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: inherit;
  background-size: inherit;
  z-index: -1;
}

.login-form-container {
  width: 640px;
  // height: 660px;
  background: rgba(255, 255, 255, 0.8);
  border-radius: 24px 24px 24px 24px;
  padding: 50px 50px 20px 50px;
  z-index: 100;
  // position: absolute;
  // top: 19vh;
  // right: 6vw;
  // scale: 0.7;
  .tit {
    font-weight: 800;
    font-size: 36px;
    color: #272b33;
  }
  .txt {
    font-weight: 500;
    font-size: 20px;
    color: #a8b0bc;
    line-height: 30px;
    margin: 8px 0 20px 0;
  }
}
@media screen and (max-width: 1450px) {
  .login-form-container {
    scale: 0.9;
  }
}

.logo {
  text-align: center;
  margin-bottom: 30px;
  position: absolute;
  left: 80px;
  top: 60px;
  img{
    width: 290px;
    height: auto;
  }
}

/* 可以添加更多样式来美化表单 */
</style>
<style lang="less">
.login-container {
  min-width: 750px;
  min-height: 600px;
  overflow-x: scroll;
  overflow-y: scroll;
  .el-input__wrapper {
    height: 3em;
    background: #ffffff;
    border-radius: 8px 8px 8px 8px;
    border: 1px solid #d3dae5;
    // margin-top: 10px;
    font-size: 18px;
  }
  .el-input__wrapper.is-focus {
    box-shadow: none !important;
  }
  .el-input__wrapper:hover {
    box-shadow: none !important;
  }
  .btn-group {
    width: 100%;

    .el-button {
      width: 100%;
      height: 56px;
      margin-top: 20px;
    }
  }
}
</style>
