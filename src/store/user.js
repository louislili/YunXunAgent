import { defineStore } from 'pinia'
import request from '@/utils/request'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'

const router = useRouter()

export const useUserStore = defineStore({
  id: 'user',
  state: () => ({
    token: '', // 存储用户的token
  }),
  actions: {
    login(payload) {
      return new Promise((resolve, reject) => {
        // 这里应该是调用 API 进行登录的代码
        // 假设 API 调用成功，我们接收到一个包含 token 的响应
        request
          .post('/login', payload)
          .then((response) => {
            // 假设 response.data 包含从服务器返回的 token
            this.token = response.token
            if (response.code !== 200) {
              ElMessage.error(response.msg)
              reject(response.msg)
            }
            else {
              ElMessage.success(response.msg)
              resolve(response)
            }
          })
          .catch((error) => {
            reject(error)
          })
      })
    },
    // 登出方法
    logout() {
      this.token = '' // 清空token
      // 进行其他登出操作，比如跳转到登录页面
      localStorage.clear()
      window.location.href = '/login'
    },
    saveState() {
      const stateToSave = { token: this.token }
      localStorage.setItem('miGptStore', JSON.stringify(stateToSave))
    }
  },
})
