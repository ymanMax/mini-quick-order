const app = getApp()
const mockRatings = require('../../mock/ratings.js')

Page({
  data: {
    orderId: '',
    dishesList: [],
    // 评价表单数据
    ratingForm: {},
    // 提交状态
    submitting: false,
    // 积分奖励提示
    showRewardModal: false,
    rewardPoints: 0
  },

  onLoad: function (options) {
    const { orderId } = options
    this.setData({
      orderId: orderId || '1' // 默认使用订单1的mock数据
    })
    this.loadDishesForRating()
  },

  // 加载待评价的菜品列表
  loadDishesForRating() {
    wx.showLoading({
      title: '加载中...'
    })

    // 模拟API请求延迟
    setTimeout(() => {
      try {
        const dishes = mockRatings.getOrderDishesForRating(this.data.orderId)
        console.log('dishes:', dishes);

        // 初始化评价表单数据
        const ratingForm = {}
        dishes.forEach(dish => {
          ratingForm[dish.id] = {
            score: 5, // 默认5星
            comment: '',
            images: []
          }
        })

        this.setData({
          dishesList: dishes,
          ratingForm: ratingForm
        })

        wx.hideLoading()
      } catch (error) {
        console.error('加载菜品失败:', error)
        wx.hideLoading()
        wx.showToast({
          title: '加载失败，请重试',
          icon: 'none'
        })
      }
    }, 500)
  },

  // 评分改变
  onScoreChange(e) {
    const { dishId } = e.currentTarget.dataset
    const { score } = e.detail

    this.setData({
      [`ratingForm[${dishId}].score`]: score
    })
  },

  // 评价内容输入
  onCommentInput(e) {
    const { dishId } = e.currentTarget.dataset
    const { value } = e.detail

    this.setData({
      [`ratingForm[${dishId}].comment`]: value
    })
  },

  // 图片上传
  onImageUpload(e) {
    const { dishId } = e.currentTarget.dataset
    const { file } = e.detail

    // 模拟图片上传成功
    const mockImageUrl = `/images/upload/${Date.now()}-${Math.random().toString(36).substr(2, 9)}.jpg`

    const currentImages = this.data.ratingForm[dishId].images
    currentImages.push({
      url: mockImageUrl,
      name: file.name
    })

    this.setData({
      [`ratingForm[${dishId}].images`]: currentImages
    })

    wx.showToast({
      title: '图片上传成功',
      icon: 'success'
    })
  },

  // 删除已上传的图片
  onImageDelete(e) {
    const { dishId, index } = e.currentTarget.dataset

    const currentImages = this.data.ratingForm[dishId].images
    currentImages.splice(index, 1)

    this.setData({
      [`ratingForm[${dishId}].images`]: currentImages
    })
  },

  // 提交评价
  submitRating() {
    if (this.data.submitting) {
      return
    }

    // 验证评价内容
    const isValid = this.validateRating()
    if (!isValid) {
      return
    }

    this.setData({
      submitting: true
    })

    wx.showLoading({
      title: '提交中...'
    })

    // 模拟API请求延迟
    setTimeout(() => {
      try {
        // 调用mock的提交评价接口
        const response = mockRatings.submitRatingResponse

        if (response.code === '0000') {
          // 提交成功，显示积分奖励
          this.setData({
            showRewardModal: true,
            rewardPoints: response.data.rewardPoints
          })

          wx.hideLoading()
        } else {
          throw new Error(response.message || '提交失败')
        }
      } catch (error) {
        console.error('提交评价失败:', error)
        wx.hideLoading()
        wx.showToast({
          title: error.message || '提交失败，请重试',
          icon: 'none'
        })
      } finally {
        this.setData({
          submitting: false
        })
      }
    }, 1000)
  },

  // 验证评价内容
  validateRating() {
    const { ratingForm, dishesList } = this.data

    // 检查每个菜品是否都有评分
    for (let dish of dishesList) {
      const rating = ratingForm[dish.id]
      if (!rating || rating.score === undefined || rating.score === 0) {
        wx.showToast({
          title: `${dish.name} 请打分`,
          icon: 'none'
        })
        return false
      }
    }

    return true
  },

  // 关闭积分奖励弹窗
  closeRewardModal() {
    this.setData({
      showRewardModal: false
    })

    // 返回上一页
    wx.navigateBack()
  },

  // 查看菜品详情
  viewDishDetail(e) {
    const { dishId } = e.currentTarget.dataset
    const dish = this.data.dishesList.find(d => d.id === dishId)

    if (dish) {
      wx.navigateTo({
        url: `/pages/productDetail/index?dishId=${dishId}&dishName=${encodeURIComponent(dish.name)}`
      })
    }
  }
})
