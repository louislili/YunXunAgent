/**
   * 判断是否为空
   * @param param
   * @returns {boolean}
   */
export function isEmpty(param) {
  // 对象
  if (typeof param === 'object') {
    /* 是否为数组 */
    if ((param == null) || (Object.prototype.toString.call(param) === '[object Array]' && param.length === 0) || (param.hasOwnProperty('length') && param.length === 0)) {
      return true
    }
    /* 对象 */
    for (const name in param) {
      return false
    }
  }
  return (param == null || typeof param === 'undefined' || (typeof param === 'string' && param === '') || (typeof param === 'number' && isNaN(param)))
}

// 防抖
export function debounce(fn) {
  console.log(1)
  let t = null // 只会执行一次
  debugger

  return function() {
    if (t) {
      clearTimeout(t)
    }
    t = setTimeout(() => {
      console.log(temp) // 可以获取
      // console.log(arguments[0]) //undefined
      fn.apply(this, arguments)
      // 在这个回调函数里面的argument是这个回调函数的参数，因为没有参数所以undefined，可以通过外面的函数赋值来进行访问
      // 也可以改变成箭头函数,箭头函数的this是指向定义函数的那一层的，所以访问到的arguments是上一层函数的arguments
    }, 1000)

  }
}
// 节流
export function throttle(fn, delay = 200) {
  let timer = null
  console.log(fn)
  debugger
  return function() {
    if (timer) return
    timer = setTimeout(() => {
      debugger
      fn.apply(this, arguments)
      timer = null
    })
  }
}
// 下拉动画
export function animation(obj, target, fn1) {
  console.log('000')
  
  // 清除之前的定时器
  clearInterval(obj.timer)
  
  // 设置新的定时器
  obj.timer = setInterval(function() {
    // 计算步长
    let step = (target - obj.scrollTop) / 5
    step = step > 0 ? Math.ceil(step) : Math.floor(step)
    
    // 检查是否达到目标位置
    if (Math.abs(target - obj.scrollTop) <= Math.abs(step)) {
      obj.scrollTop = target
      clearInterval(obj.timer)
      if (fn1) {
        fn1()
      }
    }
    else {
      // 更新滚动位置
      obj.scrollTop += step
    }
  }, 20)
}
// export function animation(obj, target, fn1) {
//   console.log('000')
  
//   // console.log(fn1);
//   // fn是一个回调函数，在定时器结束的时候添加
//   // 每次开定时器之前先清除掉定时器
//   clearInterval(obj.timer)
//   obj.timer = setInterval(function() {
//     // 步长计算公式  越来越小
//     // 步长取整
//     let step = (target - obj.scrollTop) / 10
//     step = step > 0 ? Math.ceil(step) : Math.floor(step)
//     if (obj.scrollTop >= target) {
//       clearInterval(obj.timer)
//       // 如果fn1存在，调用fn
//       if (fn1) {
//         fn1()
//       }
//     }
//     else {
//       // 每30毫秒就将新的值给obj.left
//       obj.scrollTop = obj.scrollTop + step
//     }
//   }, 10)
// }

// 判断文件类型
export function judgeFileType(file) {
  if (file == null || file == '') {  
    alert('请选择要上传的图片!')  
    return false  
  }  
  if (file.lastIndexOf('.') == -1) { // 如果不存在"."    
    alert('路径不正确!')  
    return false  
  }  
  const AllImgExt = '.jpg|.jpeg|.gif|.bmp|.png|'  
  const extName = file.substring(file.lastIndexOf('.')).toLowerCase()// （把路径中的所有字母全部转换为小写）          
  if (AllImgExt.indexOf(extName + '|') == -1) {  
    ErrMsg = '该文件类型不允许上传。请上传 ' + AllImgExt + ' 类型的文件，当前文件类型为' + extName  
    alert(ErrMsg)  
    return false  
  }  
}

// 文件类型
export function fileType() {
  return {
    'application/msword': 'word',
    'application/pdf': 'pdf',
    'application/vnd.ms-powerpoint': 'ppt',
    'application/vnd.ms-excel': 'excel',
    'aplication/zip': 'zpi',
  }
}

export function isValidJSON(text) {
  try {
    JSON.parse(text)
    return true
  }
  catch (error) {
    return false
  }
}

export function isArray(value) {
  if (typeof Array.isArray === 'function') {
    return Array.isArray(value)
  } 
  return Object.prototype.toString.call(value) === '[object Array]'
    
}

/**
* 参数处理
* @param {*} params  参数
*/
export function tansParams(params) {
  let result = ''
  for (const propName of Object.keys(params)) {
    const value = params[propName]
    const part = encodeURIComponent(propName) + '='
    if (value !== null && value !== '' && typeof (value) !== 'undefined') {
      if (typeof value === 'object') {
        for (const key of Object.keys(value)) {
          if (value[key] !== null && value[key] !== '' && typeof (value[key]) !== 'undefined') {
            const params = propName + '[' + key + ']'
            const subPart = encodeURIComponent(params) + '='
            result += subPart + encodeURIComponent(value[key]) + '&'
          }
        }
      }
      else {
        result += part + encodeURIComponent(value) + '&'
      }
    }
  }
  return result
}

// 验证是否为blob格式
export function blobValidate(data) {
  return data.type !== 'application/json'
}

// 判断是否包含中文
export function containsChinese(str) {
  return /[\u4e00-\u9fa5]/.test(str)
}

export function DownLoad ({ attachmentUrl,attachmentName }) {
	if(isEmpty(attachmentUrl)) {return}
	let param = {
		name: attachmentName.split('.')[0],
		extName: attachmentName.split('.')[1],
		address: attachmentUrl,
	}
	doDownload(param)
	// window.open(attachmentUrl, '_blank')
}

// 文件下载
export function doDownload(item) {
	let aUrl = item.address;
	let extNameIcon = item.extName;
	let extName = item.name;
	if (extName.includes(".")) {
		extName = extName.split(".")[0];
	}
	let xml = new XMLHttpRequest();
	xml.open("GET", aUrl, true);
	xml.responseType = "blob";
	xml.onload = () => {
		let url = window.URL.createObjectURL(xml.response);
		let a = document.createElement("a");
		a.href = url;
		a.download = `${extName}.${extNameIcon}`;
		a.style.display = "none";
		a.click();
	};
	xml.send();
}