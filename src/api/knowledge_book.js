
/**
 * 车书知识库接口，
 * chatType固定为2，代表车书类型
 */
import request from '@/utils/request'
const CHAT_TYPE_BOOK = 2

// qa修改
export function qaUpdate(data) {
  if(data){
    data = {
      ...data,
      chatType: CHAT_TYPE_BOOK
    }
  }
  return request({
    url: '/knowledge/qa/qaUpdate',
    method: 'post',
    data: data,
  })
}
// 新增Qa数据
export function qaPushData(data) {
  if(data){
    data = {
      ...data,
      chatType: CHAT_TYPE_BOOK
    }
  }
  return request({
    url: '/knowledge/qa/qaPushData',
    method: 'post',
    data: data,
  })
}
// qa删除
export function qaDelete(data) {
  if(data){
    data = {
      ...data,
      chatType: CHAT_TYPE_BOOK
    }
  }
  return request({
    url: '/knowledge/qa/qaDelete',
    method: 'post',
    data: data,
  })
}
// 查询集合的qa列表
export function listCollectionQa(data) {
  if(data){
    data = {
      ...data,
      chatType: CHAT_TYPE_BOOK
    }
  }
  return request({
    url: '/knowledge/qa/listCollectionQa',
    method: 'post',
    data: data,
  })
}

// 查询qa详情
export function qaDetail(data) {
  if(data){
    data = {
      ...data,
      chatType: CHAT_TYPE_BOOK
    }
  }
  return request({
    url: '/knowledge/qa/qaDetail',
    method: 'post',
    data: data,
  })
}
