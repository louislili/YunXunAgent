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
        <span class="text-item-create">账号注册 </span>
      </div>
      <div class="text-item mtop20">
        <span class="text-item-span1">注册后即可上传说明书，构建智能体. </span>
      </div>
      <div class="middle-btn flex-center" style="cursor: pointer;" @click="toLogin()">返回登录</div>
      <div class="or-line flex-center">
        <div class="or-line-item"></div>
        <div class="or-text">请填写账号信息</div>
        <div class="or-line-item"></div>
      </div>
      <el-form label-position="top" label-width="auto" :model="registerForm" :rules="registerRules" ref="registerFormRef" style="max-width: 407px">

        <el-form-item label="账号" prop="username">
          <el-input v-model="registerForm.username" />
        </el-form-item>

        <el-form-item label="密码" prop="password">
          <el-input type="password" v-model="registerForm.password" show-password />
        </el-form-item>

        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input type="password" v-model="registerForm.confirmPassword" show-password />
        </el-form-item>

        <el-form-item prop="code">
          <div class="code-group">
            <div class="code-group-input">
              <el-input
                type="text"
                v-model="registerForm.code"
                placeholder="请输入验证码"
                :prefix-icon="Message"
                @keyup.enter="handleRegister"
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
          <el-button :loading="loading" type="primary" class="form-btn" @click="handleRegister">提交注册</el-button>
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
import { getCodeImg, register } from "@/api/login";
import { useRouter } from 'vue-router'

const router = useRouter()

const registerForm = ref({
  username: "",
  password: "",
  confirmPassword: "",
  code: "",
  uuid: ""
});
const registerFormRef = ref(null)

const equalToPassword = (rule, value, callback) => {
  if (registerForm.value.password !== value) {
    callback(new Error('两次输入的密码不一致'));
  } else {
    callback();
  }
};

const registerRules = ref({
  username: [
    { required: true, trigger: "blur", message: "请输入您的账号" },
    { min: 2, max: 20, message: '用户账号长度必须介于 2 和 20 之间', trigger: 'blur' }
  ],
  password: [
    { required: true, trigger: "blur", message: "请输入您的密码" },
    { min: 5, max: 20, message: "用户密码长度必须介于 5 和 20 之间", trigger: "blur" },
    { pattern: /^[^<>"'|\\]+$/, message: "不能包含非法字符：< > \" ' \\\ |", trigger: "blur" }
  ],
  confirmPassword: [
    { required: true, trigger: "blur", message: "请再次输入您的密码" },
    { required: true, validator: equalToPassword, trigger: "blur" }
  ],
  code: [{ required: true, trigger: "change", message: "请输入验证码" }]
});

const codeUrl = ref('');
const loading = ref(false);
const captchaEnabled = ref(true);

const handleRegister = () => {
  registerFormRef.value?.validate(async (valid) => {
    if (valid) {
      loading.value = true;
      const res = await register(registerForm.value);
      console.log('res', res)
      const err = res.code !== 200;

      if (!err) {
        const username = registerForm.value.username;
        await ElMessageBox.alert("<font color='red'>恭喜你，您的账号 " + username + " 注册成功！</font>", '系统提示', {
          app: undefined,
          dangerouslyUseHTMLString: true,
          type: 'success'
        });
        await router.push('/login');
      } else {
        loading.value = false;
        if (captchaEnabled.value) {
          getCode();
        }
      }
    }
  });
};


const toLogin = () => {
  router.push('/login')
}

const getCode = async () => {
  const res = await getCodeImg();
  // console.log('res',res)
  if (captchaEnabled.value) {
    if (res.code == 200) {
      codeUrl.value = res.img
      registerForm.value.uuid = res.uuid
    }
  }
};

onMounted(() => {
  getCode();
});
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
