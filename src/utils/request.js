import axios from "axios";
/**
 * 🚀 HTTP请求工具模块
 * 
 * 💡 使用说明：
 * 1. 此模块封装了axios，用于所有API请求
 * 2. 自动处理认证token和错误响应
 * 3. 支持文件下载功能
 * 
 * 🔧 配置说明：
 * - baseURL: 从环境变量VITE_API_URL读取，需要在.env文件中配置
 * - timeout: 请求超时时间（50秒）
 * 
 * 🔒 安全提醒：
 * - 不要在代码中硬编码API密钥或敏感信息
 * - 所有认证信息都通过环境变量管理
 * - 生产环境请使用HTTPS协议
 */

import { useUserStore } from "@/store/user"; // 用户状态管理
import { ElMessage } from "element-plus";
import { saveAs } from 'file-saver'
import { tansParams, blobValidate } from "@/utils/util"

// 创建axios实例
const service = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080', // ⚠️ 默认本地开发地址，请在.env文件中配置实际地址
  timeout: 50000000, // 请求超时时间
});

// 请求拦截器
service.interceptors.request.use(
  (config) => {
    const userStore = useUserStore();
    const token = userStore.token; // 假设你的token存储在用户状态中
    if (token) {
      // 将token添加到请求头中
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    if (config.url.includes("http")) {
      config.baseURL = config.url;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
service.interceptors.response.use(
  (response) => {
    const { code,msg,status } = response.data;
    // 二进制数据则直接返回
    if (response.request.responseType ===  'blob' || response.request.responseType ===  'arraybuffer') {
      return response.data
    }
    if (code === 200) {
      return response.data;
    } else if (code === 401) {
      handleResponseCode(code);

    } else if(status){
      return response.data;

    } else {
      // 处理非200状态码的逻辑
      // handleResponseCode(code);
      ElMessage.error(msg);

      return response.data;

      // return Promise.reject(new Error());
    }
  },
  (error) => {
    if (error.response) {
      handleResponseCode(error.response.code);
    } else if (error.request) {
      console.error("The request was made but no response was received");
    } else {
      console.error("Error", error.message);
    }
    return Promise.reject(error);
  }
);

// 处理响应状态码
function handleResponseCode(status) {
  const userStore = useUserStore();
  console.log(status)
  switch (status) {
    case 401:
      // 未认证，跳转到登录页面
      // userStore.logout(); // 假设你有一个登出方法
      console.log("userlogout")
      break;
    // 可以添加更多的状态码处理逻辑
    default:
      break;
  }
}

// 通用下载方法
export function download(url, params, filename, config) {
  return service.post(url, params, {
    transformRequest: [(params) => { return tansParams(params) }],
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    responseType: 'blob',
    ...config
  }).then(async (data) => {
    const isBlob = blobValidate(data)
    if (isBlob) {
      const blob = new Blob([data])
      saveAs(blob, filename)
    } else {
      const resText = await data.text()
      const rspObj = JSON.parse(resText)
      const errMsg = rspObj.msg || '系统未知错误，请联系管理员！'
      console.log('download resText',resText)
      ElMessage.error(errMsg)
    }
  }).catch((r) => {
    console.error(r)
    ElMessage.error('下载文件出现错误，请联系管理员！')
  })
}

export default service;
