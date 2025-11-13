import request from '@/utils/request'

// 上传汽车手册
export function knowledgeUploadManual(query, data) {
  return request({
    url: '/knowledge/dataset/uploadManual',
    method: 'post',
    params: query,
    data: data
  })
}
// 获取专业知识库的文件预览地址
export function knowledgeObtainFilePreviewUrl(data) {
  return request({
    url: '/knowledge/dataset/obtainFilePreviewUrl',
    method: 'post',
    data: data,
  })
}
// 知识管理栏目查询
export function knowledgeList(data) {
  return request({
    url: '/knowledge/dataset/listItem',
    method: 'post',
    data: data,
  })
}
// 根据栏目id查询知识库列表
export function knowledgeListDatasetByItem(query, data) {
  return request({
    url: '/knowledge/dataset/listDatasetByItem',
    method: 'post',
    params: query,
    data: data,
  })
}
// 查询车书知识库详情
export function knowledgeDatasetDetail(data) {
  return request({
    url: '/knowledge/dataset/datasetDetail',
    method: 'post',
    data: data,
  })
}
//   知识库修改
export function knowledgeDatasetUpdate(data) {
  return request({
    url: '/knowledge/dataset/datasetUpdate',
    method: 'post',
    data: data,
  })
}
//   知识库删除
export function knowledgeDelete(data) {
  return request({
    url: '/knowledge/dataset/datasetDelete',
    method: 'post',
    data: data,
  })
}
// 上传qa数据
export function uploadQaData(query, data) {
  return request({
    url: '/knowledge/qa/uploadQaData',
    method: 'post',
    params: query,
    data: data,
  })
}
// qa修改
export function qaUpdate(data) {
  return request({
    url: '/knowledge/qa/qaUpdate',
    method: 'post',
    data: data,
  })
}
// 新增Qa数据
export function qaPushData(data) {
  return request({
    url: '/knowledge/qa/qaPushData',
    method: 'post',
    data: data,
  })
}
// qa删除
export function qaDelete(data) {
  return request({
    url: '/knowledge/qa/qaDelete',
    method: 'post',
    data: data,
  })
}
// 查询集合的qa列表
export function listCollectionQa(data) {
  return request({
    url: '/knowledge/qa/listCollectionQa',
    method: 'post',
    data: data,
  })
}
// 导出-QA切片清单
export function exportCollectionQa2Word(data, fileName) {
  return request({
    url: '/knowledge/qa/exportCollectionQa2Word',
    method: 'post',
    data: data,
    responseType: 'blob'
  }).then(response => new Blob([response]))
    .then(blob => {
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.style.display = 'none'
      a.href = url
      a.download = fileName
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
    })
}
// 查询qa详情
export function qaDetail(data) {
  return request({
    url: '/knowledge/qa/qaDetail',
    method: 'post',
    data: data,
  })
}
// 上传文件
export async function commonUpload(file) {
  try {
    const formData = new FormData()
    formData.append('file', file)

    const uploadResponse = await request({
      url: '/common/upload',
      method: 'post',
      data: formData,
    })

    if (uploadResponse.code !== 200) {
      throw new Error(`Upload failed with code ${uploadResponse.code}`)
    }

    const previewResponse = await request({
      url: '/common/obtainFilePreviewUrl',
      method: 'post',
      data: { id: uploadResponse.data, type: 'public' },
    })

    return previewResponse
  }
  catch (error) {
    console.error('Error in commonUpload:', error)
    throw error
  }
}
// 搜索测试-全文检索
export function datasetSearchTest(data) {
  return request({
    url: '/knowledge/dataset/searchTest',
    method: 'post',
    data: data,
  })
}

// 生成小程序码
export function GenerateWxacode(book_id) {
  const _params = ("id=" + book_id)
  return request({
    url: '/weapp/wxacode/getUnlimited',
    method: 'post',
    data: {
      "type": "2",
      "params": _params,
      "page": "pages/index/index",
    }
  })
}
