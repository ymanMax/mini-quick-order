const app = getApp()
const mockRatings = require('../../mock/ratings.js')

Page({
  data: {
    dishId: '',
    dishName: '',
    // 菜品详情
    dishDetail: {},
    // 评价统计
    ratingSummary: {},
    // 评价列表
    ratingList: [],
    // 当前页码
    currentPage: 1,
    // 每页大小
    pageSize: 10,
    // 是否还有更多数据
    hasMore: true,
    // 加载状态
    loading: false,
    // 显示评价区域
    showRatings: false
  },

  onLoad: function (options) {
    const { dishId, dishName } = options
    this.setData({
      dishId: dishId || '101', // 默认使用菜品101的mock数据
      dishName: dishName || '红烧肉'
    })

    // 设置导航栏标题
    wx.setNavigationBarTitle({
      title: dishName || '菜品详情'
    })

    this.loadDishDetail()
    this.loadRatingSummary()
    this.loadRatingList()
  },

  // 加载菜品详情
  loadDishDetail() {
    wx.showLoading({
      title: '加载中...'
    })

    // 模拟API请求延迟
    setTimeout(() => {
      try {
        // 从mock数据中获取菜品详情（这里简化处理，实际应该有专门的菜品详情接口）
        const dishDetail = {
          id: this.data.dishId,
          name: this.data.dishName,
          img: '/images/dishes/hongshaorou.jpg',
          price: 48.0,
          description: '精选五花肉，配以秘制酱料，慢火炖煮而成。肥而不腻，入口即化，是一道经典的中式佳肴。',
          ingredients: ['五花肉', '姜', '蒜', '八角', '桂皮', '冰糖', '酱油', '料酒'],
          weight: '500g',
          cookingTime: '45分钟'
        }

        this.setData({
          dishDetail: dishDetail
        })

        wx.hideLoading()
      } catch (error) {
        console.error('加载菜品详情失败:', error)
        wx.hideLoading()
        wx.showToast({
          title: '加载失败，请重试',
          icon: 'none'
        })
      }
    }, 500)
  },

  // 加载评价统计
  loadRatingSummary() {
    try {
      const summary = mockRatings.getDishRatingSummary(this.data.dishId)
      this.setData({
        ratingSummary: summary
      })
    } catch (error) {
      console.error('加载评价统计失败:', error)
      // 使用默认统计数据
      this.setData({
        ratingSummary: {
          averageScore: 0,
          totalRatings: 0,
          fiveStar: 0,
          fourStar: 0,
          threeStar: 0,
          twoStar: 0,
          oneStar: 0
        }
      })
    }
  },

  // 加载评价列表
  loadRatingList(isLoadMore = false) {
    if (this.data.loading || !this.data.hasMore) {
      return
    }

    this.setData({
      loading: true
    })

    if (!isLoadMore) {
      wx.showLoading({
        title: '加载中...'
      })
    }

    // 模拟API请求延迟
    setTimeout(() => {
      try {
        const page = isLoadMore ? this.data.currentPage + 1 : 1
        const result = mockRatings.getDishRatings(this.data.dishId, page, this.data.pageSize)

        let ratingList = []
        if (isLoadMore) {
          ratingList = this.data.ratingList.concat(result.records)
        } else {
          ratingList = result.records
        }

        this.setData({
          ratingList: ratingList,
          currentPage: page,
          hasMore: page < Math.ceil(result.total / this.data.pageSize)
        })

        wx.hideLoading()
      } catch (error) {
        console.error('加载评价列表失败:', error)
        wx.hideLoading()
        wx.showToast({
          title: '加载失败，请重试',
          icon: 'none'
        })
      } finally {
        this.setData({
          loading: false
        })
      }
    }, 500)
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.setData({
      currentPage: 1,
      hasMore: true
    })
    this.loadDishDetail()
    this.loadRatingSummary()
    this.loadRatingList(false)
    wx.stopPullDownRefresh()
  },

  // 上拉加载更多
  onReachBottom() {
    this.loadRatingList(true)
  },

  // 切换显示/隐藏评价区域
  toggleRatings() {
    this.setData({
      showRatings: !this.data.showRatings
    })
  },

  // 预览图片
  previewImage(e) {
    const { urls, current } = e.currentTarget.dataset
    wx.previewImage({
      urls: urls,
      current: current
    })
  },

  // 返回上一页
  goBack() {
    wx.navigateBack()
  },

  // 获取星级百分比
  getRatingPercent(star) {
    const { ratingSummary } = this.data
    const total = ratingSummary.totalRatings || 1
    let count = 0

    switch (star) {
      case '5':
        count = ratingSummary.fiveStar || 0
        break
      case '4':
        count = ratingSummary.fourStar || 0
        break
      case '3':
        count = ratingSummary.threeStar || 0
        break
      case '2':
        count = ratingSummary.twoStar || 0
        break
      case '1':
        count = ratingSummary.oneStar || 0
        break
      default:
        count = 0
    }

    return Math.round((count / total) * 100)
  },

  // 获取星级数量
  getRatingCount(star) {
    const { ratingSummary } = this.data

    switch (star) {
      case '5':
        return ratingSummary.fiveStar || 0
      case '4':
        return ratingSummary.fourStar || 0
      case '3':
        return ratingSummary.threeStar || 0
      case '2':
        return ratingSummary.twoStar || 0
      case '1':
        return ratingSummary.oneStar || 0
      default:
        return 0
    }
  }
})
