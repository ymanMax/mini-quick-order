const app = getApp()

Page({
  data: {
    noBack: false,
    orderInfo: {},
    bookId: '',
    goods: [],
    showCartPop: false, // 是否显示购物车列表
    showGoodsDetailPOP: false, // 是否显示商品详情
    activeTab: 0, // 0: 分类点餐, 1: 智能推荐

    // 用户口味偏好设置
    userPreferences: {
      spiciness: [' mild', 'spicy', 'very_spicy'], // 用户能接受的辣度
      priceRange: [0, 100], // 价格区间
      tasteTags: ['辣', '咸香', '海鲜', '甜品'] // 用户偏好的口味标签
    },

    // 智能推荐数据
    recommendData: {
      mayLike: [
        {
          id: 101,
          name: '川味宫保鸡丁',
          dishesPrice: 28,
          simpleDesc: '经典川菜，鸡肉嫩滑，花生香脆',
          img: '/images/dishes/101.jpg',
          tasteTags: ['辣', '咸香', '下饭菜'],
          spiciness: 'spicy',
          price: 28
        },
        {
          id: 102,
          name: '麻婆豆腐',
          dishesPrice: 22,
          simpleDesc: '麻辣鲜香，豆腐嫩滑，川菜代表',
          img: '/images/dishes/102.jpg',
          tasteTags: ['麻辣', '嫩滑', '经典'],
          spiciness: 'very_spicy',
          price: 22
        }
      ],
      hot: [
        {
          id: 201,
          name: '招牌红烧肉',
          dishesPrice: 38,
          simpleDesc: '肥而不腻，入口即化，桌桌必点',
          img: '/images/dishes/201.jpg',
          tasteTags: ['甜香', '软糯', '招牌菜'],
          spiciness: 'mild',
          price: 38
        },
        {
          id: 202,
          name: '蒜蓉粉丝蒸扇贝',
          dishesPrice: 48,
          simpleDesc: '新鲜扇贝，蒜蓉香郁，粉丝吸收鲜美汤汁',
          img: '/images/dishes/202.jpg',
          tasteTags: ['海鲜', '蒜蓉', '鲜美'],
          spiciness: 'mild',
          price: 48
        },
        {
          id: 203,
          name: '扬州炒饭',
          dishesPrice: 25,
          simpleDesc: '粒粒分明，配料丰富，经典主食',
          img: '/images/dishes/203.jpg',
          tasteTags: ['清淡', '营养', '主食'],
          spiciness: 'mild',
          price: 25
        }
      ],
      new: [
        {
          id: 301,
          name: '泰式咖喱虾',
          dishesPrice: 58,
          simpleDesc: '香浓咖喱，新鲜大虾，泰国风味',
          img: '/images/dishes/301.jpg',
          tasteTags: ['咖喱', '海鲜', '泰式'],
          spiciness: 'mild',
          price: 58
        },
        {
          id: 302,
          name: '抹茶提拉米苏',
          dishesPrice: 28,
          simpleDesc: '细腻抹茶，浓郁奶香，甜蜜收尾',
          img: '/images/dishes/302.jpg',
          tasteTags: ['甜品', '抹茶', '细腻'],
          spiciness: 'mild',
          price: 28
        }
      ]
    },

    showPingtuanPop: false,
    share_goods_id: undefined,
    share_pingtuan_open_id: undefined,
    lijipingtuanbuy: false,
    pingtuan_open_id: undefined
  },
  onLoad: function (options) {
    this.setData({
      bookId: options.id,
      noBack: options.type
    })
    this.getCartInfo(options.id)
    // 初始化时根据用户偏好过滤推荐数据
    this.filterRecommendationsByPreferences()
  },

  // 根据用户口味偏好过滤推荐数据
  filterRecommendationsByPreferences() {
    const { recommendData, userPreferences } = this.data
    const { spiciness: preferredSpiciness, priceRange, tasteTags: preferredTasteTags } = userPreferences

    // 过滤函数
    const filterDish = (dish) => {
      // 检查辣度
      const matchesSpiciness = preferredSpiciness.includes(dish.spiciness)

      // 检查价格区间
      const matchesPrice = dish.price >= priceRange[0] && dish.price <= priceRange[1]

      // 检查口味标签（至少匹配一个）
      const matchesTaste = preferredTasteTags.some(tag =>
        dish.tasteTags.some(dishTag => dishTag.includes(tag))
      )

      return matchesSpiciness && matchesPrice && matchesTaste
    }

    // 过滤各个推荐类别的数据
    const filteredRecommendData = {
      mayLike: recommendData.mayLike.filter(filterDish),
      hot: recommendData.hot.filter(filterDish),
      new: recommendData.new.filter(filterDish)
    }

    this.setData({
      recommendData: filteredRecommendData
    })
  },
  onShow: function(){
    
  },
  // 获取购物车信息 - Mock版本
  getCartInfo(bookId, fresh) {
    // Mock数据
    const mockData = {
      code: '0000',
      data: {
        id: bookId,
        totalPrice: 0,
        depositPrice: 0,
        orderDishesModels: [],
        reservationDate: new Date().toISOString()
      }
    };

    const tempObj = mockData.data || {};
    tempObj.orderTm = app.formatTime ? app.formatTime(tempObj.reservationDate) : tempObj.reservationDate;
    this.setData({
      orderInfo: tempObj,
    });
    if (fresh) {
      this.dealNum(this.data.goods)
    } else {
      this.categories()
    }
  },

  // 获取分类 - Mock版本
  categories() {
    // Mock分类数据
    const mockCategories = [
      {
        id: 1,
        dictLabel: '川菜',
        dictValue: 'chuan_cai',
        badge: 0
      },
      {
        id: 2,
        dictLabel: '粤菜',
        dictValue: 'yue_cai',
        badge: 0
      },
      {
        id: 3,
        dictLabel: '湘菜',
        dictValue: 'xiang_cai',
        badge: 0
      },
      {
        id: 4,
        dictLabel: '主食',
        dictValue: 'staple_food',
        badge: 0
      },
      {
        id: 5,
        dictLabel: '甜品',
        dictValue: 'dessert',
        badge: 0
      }
    ];

    this.setData({
      categories: mockCategories,
      categorySelected: mockCategories[0] || {}
    });
    this.getGoodsList()
  },

  // 获取商品列表 - Mock版本
  getGoodsList() {
    // 根据不同分类返回不同的Mock商品数据
    const category = this.data.categorySelected.dictValue;
    let mockGoods = [];

    switch(category) {
      case 'chuan_cai':
        mockGoods = [
          {
            id: 1,
            name: '麻婆豆腐',
            dishesPrice: 22,
            simpleDesc: '麻辣鲜香，豆腐嫩滑，川菜代表',
            img: '/images/dishes/ma_po_tofu.jpg',
            hasNum: 0
          },
          {
            id: 2,
            name: '宫保鸡丁',
            dishesPrice: 28,
            simpleDesc: '经典川菜，鸡肉嫩滑，花生香脆',
            img: '/images/dishes/gong_bao_ji_ding.jpg',
            hasNum: 0
          },
          {
            id: 3,
            name: '水煮鱼',
            dishesPrice: 58,
            simpleDesc: '鲜嫩鱼片，麻辣过瘾，川菜名菜',
            img: '/images/dishes/shui_zhu_yu.jpg',
            hasNum: 0
          }
        ];
        break;

      case 'yue_cai':
        mockGoods = [
          {
            id: 4,
            name: '白切鸡',
            dishesPrice: 45,
            simpleDesc: '皮爽肉嫩，原汁原味，粤菜经典',
            img: '/images/dishes/bai_qie_ji.jpg',
            hasNum: 0
          },
          {
            id: 5,
            name: '蒸蛋羹',
            dishesPrice: 15,
            simpleDesc: '嫩滑如丝，营养丰富，老少皆宜',
            img: '/images/dishes/zheng_dan_geng.jpg',
            hasNum: 0
          },
          {
            id: 6,
            name: '烧鹅',
            dishesPrice: 68,
            simpleDesc: '皮脆肉嫩，肥而不腻，粤菜名菜',
            img: '/images/dishes/shao_e.jpg',
            hasNum: 0
          }
        ];
        break;

      case 'xiang_cai':
        mockGoods = [
          {
            id: 7,
            name: '辣椒炒肉',
            dishesPrice: 32,
            simpleDesc: '辣椒香郁，肉片嫩滑，湘菜代表',
            img: '/images/dishes/la_jiao_chao_rou.jpg',
            hasNum: 0
          },
          {
            id: 8,
            name: '剁椒鱼头',
            dishesPrice: 55,
            simpleDesc: '鱼头鲜嫩，剁椒香辣，湘菜名菜',
            img: '/images/dishes/duo_jiao_yu_tou.jpg',
            hasNum: 0
          }
        ];
        break;

      case 'staple_food':
        mockGoods = [
          {
            id: 9,
            name: '扬州炒饭',
            dishesPrice: 25,
            simpleDesc: '粒粒分明，配料丰富，经典主食',
            img: '/images/dishes/yang_zhou_chao_fan.jpg',
            hasNum: 0
          },
          {
            id: 10,
            name: '白米饭',
            dishesPrice: 3,
            simpleDesc: '香软可口，主食必备',
            img: '/images/dishes/bai_mi_fan.jpg',
            hasNum: 0
          }
        ];
        break;

      case 'dessert':
        mockGoods = [
          {
            id: 11,
            name: '提拉米苏',
            dishesPrice: 28,
            simpleDesc: '细腻口感，浓郁奶香，经典甜品',
            img: '/images/dishes/ti_la_mi_su.jpg',
            hasNum: 0
          },
          {
            id: 12,
            name: '芒果布丁',
            dishesPrice: 18,
            simpleDesc: 'Q弹爽滑，芒果香甜，夏日必备',
            img: '/images/dishes/mang_guo_bu_ding.jpg',
            hasNum: 0
          }
        ];
        break;

      default:
        mockGoods = [];
    }

    this.dealNum(mockGoods);
  },
  dealNum(records) {
    const { orderDishesModels } = this.data.orderInfo
    records.forEach(item => item.hasNum = 0)
    orderDishesModels.forEach((item) => {
      records.forEach((itm) => {
        if (item.dishesId == itm.id) {
          itm.hasNum = item.dishesNum
        }
      })
    });
    this.setData({
      goods: records
    })
  },
  cartStepChange(e) {
    const { orderDishesModels } = this.data.orderInfo
    const tempOrder = JSON.parse(JSON.stringify(orderDishesModels))
    const { idx } = e.currentTarget.dataset
    if (e.detail == 0) {
      tempOrder.splice(idx, 1)
    } else {
      tempOrder[idx].dishesNum = e.detail
    }
    this.sendCart(tempOrder)
  },
  // 发送购物车数据 - Mock版本
  sendCart(tempOrder) {
    wx.hideLoading();

    // 计算总价格
    let totalPrice = 0;
    tempOrder.forEach(item => {
      totalPrice += item.dishesPrice * item.dishesNum;
    });

    // 更新本地数据
    this.setData({
      'orderInfo.orderDishesModels': tempOrder,
      'orderInfo.totalPrice': totalPrice
    });

    // 刷新购物车
    this.getCartInfo(this.data.bookId, true);

    wx.showToast({
      title: '添加成功',
      icon: 'success'
    });
  },
  addCart(e) {
    const index = e.currentTarget.dataset.idx
    const chooseItem = this.data.goods[index]
    wx.showLoading({
      title: '',
    })
    const { orderDishesModels } = this.data.orderInfo
    const tempOrder = JSON.parse(JSON.stringify(orderDishesModels))
    const hasIndex = tempOrder.findIndex(item => item.dishesId == chooseItem.id)
    if (hasIndex > -1) {
      tempOrder[hasIndex].dishesNum += 1
    } else {
      tempOrder.push({
        dishesNum: 1,
        dishesId: chooseItem.id,
        dishesPrice: chooseItem.dishesPrice
      })
    }
    this.sendCart(tempOrder)
  },
  goPay() {
    if (this.data.noBack) {
      wx.navigateTo({
        url: `/pages/orderDetail/index?id=${this.data.bookId}`
      })
      return
    }
    wx.navigateBack()
  },
  showCartPop() {
    this.setData({
      showCartPop: true
    })
  },
  hideCartPop() {
    this.setData({
      showCartPop: false
    })
  },
  clearCart() {
    app.confirm({ content: '确认清空购物车？' }, (res) => {
      if (res.cancel) return
      wx.showLoading({
        title: '',
      })
      this.sendCart([])
    })
  },
  categoryClick(e) {
    const index = e.currentTarget.dataset.idx
    const categorySelected = this.data.categories[index]
    this.setData({
      page: 1,
      categorySelected,
      scrolltop: 0
    })
    this.getGoodsList()
  },
  async shippingCarInfo() {
    const res = await WXAPI.shippingCarInfo(wx.getStorageSync('token'))
    if (res.code == 0) {
      this.setData({
        shippingCarInfo: res.data
      })
    } else {
      this.setData({
        shippingCarInfo: null,
        showCartPop: false
      })
    }
    this.processBadge()
  },
  async skuClick(e) {
    const index1 = e.currentTarget.dataset.idx1
    const index2 = e.currentTarget.dataset.idx2
    const curGoodsMap = this.data.curGoodsMap
    curGoodsMap.properties[index1].childsCurGoods.forEach(ele => {
      ele.selected = false
    })
    curGoodsMap.properties[index1].childsCurGoods[index2].selected = true
    this.setData({
      curGoodsMap
    })
    this.calculateGoodsPrice()
  },
  async calculateGoodsPrice() {
    const curGoodsMap = this.data.curGoodsMap
    // 计算最终的商品价格
    let price = curGoodsMap.basicInfo.minPrice
    let originalPrice = curGoodsMap.basicInfo.originalPrice
    let totalScoreToPay = curGoodsMap.basicInfo.minScore
    let buyNumMax = curGoodsMap.basicInfo.stores
    let buyNumber = curGoodsMap.basicInfo.minBuyNumber
    if (this.data.shopType == 'toPingtuan') {
      price = curGoodsMap.basicInfo.pingtuanPrice
    }
    // 计算 sku 价格
    const canSubmit = this.skuCanSubmit()
    if (canSubmit) {
      let propertyChildIds = "";
      if (curGoodsMap.properties) {
        curGoodsMap.properties.forEach(big => {
          const small = big.childsCurGoods.find(ele => {
            return ele.selected
          })
          propertyChildIds = propertyChildIds + big.id + ":" + small.id + ","
        })
      }
      const res = await WXAPI.goodsPrice(curGoodsMap.basicInfo.id, propertyChildIds)
      if (res.code == 0) {
        price = res.data.price
        if (this.data.shopType == 'toPingtuan') {
          price = res.data.pingtuanPrice
        }
        originalPrice = res.data.originalPrice
        totalScoreToPay = res.data.score
        buyNumMax = res.data.stores
      }
    }
    // 计算时段定价的价格
    if (this.data.goodsTimesSchedule) {
      const a = this.data.goodsTimesSchedule.find(ele => ele.active)
      if (a) {
        const b = a.items.find(ele => ele.active)
        if (b) {
          price = b.price
          buyNumMax = b.stores
        }
      }
    }
    // 计算配件价格
    if (this.data.goodsAddition) {
      this.data.goodsAddition.forEach(big => {
        big.items.forEach(small => {
          if (small.active) {
            price = (price*100 + small.price*100) / 100
          }
        })
      })
    }
    curGoodsMap.price = price
    this.setData({
      curGoodsMap,
      buyNumMax
    });
  },
  async skuClick2(e) {
    const propertyindex = e.currentTarget.dataset.idx1
    const propertychildindex = e.currentTarget.dataset.idx2

    const goodsAddition = this.data.goodsAddition
    const property = goodsAddition[propertyindex]
    const child = property.items[propertychildindex]
    if (child.active) {
      // 该操作为取消选择
      child.active = false
      this.setData({
        goodsAddition
      })
      this.calculateGoodsPrice()
      return
    }
    // 单选配件取消所有子栏目选中状态
    if (property.type == 0) {
      property.items.forEach(child => {
        child.active = false
      })
    }
    // 设置当前选中状态
    child.active = true
    this.setData({
      goodsAddition
    })
    this.calculateGoodsPrice()
  },
  skuCanSubmit() {
    const curGoodsMap = this.data.curGoodsMap
    let canSubmit = true
    if (curGoodsMap.properties) {
      curGoodsMap.properties.forEach(big => {
        const small = big.childsCurGoods.find(ele => {
          return ele.selected
        })
        if (!small) {
          canSubmit = false
        }
      })
    }
    if (this.data.goodsTimesSchedule) {
      const a = this.data.goodsTimesSchedule.find(ele => ele.active)
      if (!a) {
        canSubmit = false
      } else {
        const b = a.items.find(ele => ele.active)
        if (!b) {
          canSubmit = false
        }
      }
    }
    return canSubmit
  },
  additionCanSubmit() {
    const curGoodsMap = this.data.curGoodsMap
    let canSubmit = true
    if (curGoodsMap.basicInfo.hasAddition) {
      this.data.goodsAddition.forEach(ele => {
        if (ele.required) {
          const a = ele.items.find(item => {return item.active})
          if (!a) {
            canSubmit = false
          }
        }
      })
    }
    return canSubmit
  },
  async addCart2() {
    const token = wx.getStorageSync('token')
    const curGoodsMap = this.data.curGoodsMap
    const canSubmit = this.skuCanSubmit()
    const additionCanSubmit = this.additionCanSubmit()
    if (!canSubmit || !additionCanSubmit) {
      wx.showToast({
        title: '请选择规格',
        icon: 'none'
      })
      return
    }
    const sku = []
    if (curGoodsMap.properties) {
      curGoodsMap.properties.forEach(big => {
        const small = big.childsCurGoods.find(ele => {
          return ele.selected
        })
        sku.push({
          optionId: big.id,
          optionValueId: small.id
        })
      })
    }
    const goodsAddition = []
    if (this.data.goodsAddition) {
      this.data.goodsAddition.forEach(ele => {
        ele.items.forEach(item => {
          if (item.active) {
            goodsAddition.push({
              id: item.id,
              pid: item.pid
            })
          }
        })
      })
    }
    wx.showLoading({
      title: '',
    })
    const d = {
      token,
      goodsId: curGoodsMap.basicInfo.id,
      number: curGoodsMap.number,
      sku: sku && sku.length > 0 ? JSON.stringify(sku) : '',
      addition: goodsAddition && goodsAddition.length > 0 ? JSON.stringify(goodsAddition) : '',
    }
    if (this.data.goodsTimesSchedule) {
      const a = this.data.goodsTimesSchedule.find(ele => ele.active)
      if (a) {
        const b = a.items.find(ele => ele.active)
        if (b) {
          d.goodsTimesDay = a.day
          d.goodsTimesItem = b.name
        }
      }
    }
    const res = await WXAPI.shippingCarInfoAddItemV2(d)
    wx.hideLoading()
    if (res.code == 2000) {
      this.hideGoodsDetailPOP()
      return
    }
    if (res.code != 0) {
      wx.showToast({
        title: res.msg,
        icon: 'none'
      })
      return
    }
    this.hideGoodsDetailPOP()
    this.shippingCarInfo()
  },
  goodsStepChange(e) {
    const curGoodsMap = this.data.curGoodsMap
    curGoodsMap.number = e.detail
    this.setData({
      curGoodsMap
    })
  },
  async showGoodsDetailPOP(e) {
    const index = e.currentTarget.dataset.idx
    const goodsId = this.data.goods[index].id
    this._showGoodsDetailPOP(goodsId)
    this.goodsAddition(goodsId)
    this._goodsTimesSchedule(goodsId)
  },
  async _showGoodsDetailPOP(goodsId) {
    const token = wx.getStorageSync('token')
    const res = await WXAPI.goodsDetail(goodsId)
    if (res.code != 0) {
      wx.showToast({
        title: res.msg,
        icon: 'none'
      })
      return
    }
    wx.hideTabBar()
    res.data.price = res.data.basicInfo.minPrice
    res.data.number = res.data.basicInfo.minBuyNumber
    const _data = {
      curGoodsMap: res.data,
      pingtuan_open_id: null,
      lijipingtuanbuy: false
    }
    if (res.data.basicInfo.pingtuan) {
      _data.showPingtuanPop = true
      _data.showGoodsDetailPOP = false
      // 获取拼团设置
      const resPintuanSet = await WXAPI.pingtuanSet(goodsId)
      if (resPintuanSet.code != 0) {
        _data.showPingtuanPop = false
        _data.showGoodsDetailPOP = true
        wx.showToast({
          title: "拼团功能未开启",
          icon: 'none'
        })
        return
      } else {
        _data.pintuanSet = resPintuanSet.data
        // 是否是别人分享的团进来的
        if (this.data.share_goods_id && this.data.share_goods_id == goodsId && this.data.share_pingtuan_open_id) {
          // 分享进来的
          _data.pingtuan_open_id = this.data.share_pingtuan_open_id
        } else {
          // 不是通过分享进来的
          const resPintuanOpen = await WXAPI.pingtuanOpen(token, goodsId)
          if (resPintuanOpen.code != 0) {
            wx.showToast({
              title: resPintuanOpen.msg,
              icon: 'none'
            })
            return
          }
          _data.pingtuan_open_id = resPintuanOpen.data.id
        }
        // 读取拼团记录
        const helpUsers = []
        for (let i = 0; i < _data.pintuanSet.numberOrder; i++) {
          helpUsers[i] = '/images/who.png'
        }
        _data.helpNumers = 0
        const resPingtuanJoinUsers = await WXAPI.pingtuanJoinUsers(_data.pingtuan_open_id)
        if (resPingtuanJoinUsers.code == 700 && this.data.share_pingtuan_open_id) {
          this.data.share_pingtuan_open_id = null
          this._showGoodsDetailPOP(goodsId)
          return
        }
        if (resPingtuanJoinUsers.code == 0) {
          _data.helpNumers = resPingtuanJoinUsers.data.length
          resPingtuanJoinUsers.data.forEach((ele, index) => {
            if (_data.pintuanSet.numberOrder > index) {
              helpUsers.splice(index, 1, ele.apiExtUserHelp.avatarUrl)
            }
          })
        }
        _data.helpUsers = helpUsers
      }
    } else {
      _data.showPingtuanPop = false
      _data.showGoodsDetailPOP = true
    }
    this.setData(_data)
  },
  hideGoodsDetailPOP() {
    this.setData({
      showGoodsDetailPOP: false,
      showPingtuanPop: false
    })
    if (!this.data.scanDining) {
      wx.showTabBar()
    }
  },
  async goodsAddition(goodsId){
    const res = await WXAPI.goodsAddition(goodsId)
    if (res.code == 0) {
      this.setData({
        goodsAddition: res.data
      })
    } else {
      this.setData({
        goodsAddition: null
      })
    }
  },
  tabbarChange(e) {
    if (e.detail == 1) {
      wx.navigateTo({
        url: '/pages/orderDetail/index',
      })
    }
    if (e.detail == 2) {
      wx.navigateTo({
        url: '/pages/orderDetail/order',
      })
    }
  },
  // 显示分类和商品数量徽章
  processBadge() {
    const categories = this.data.categories
    const goods = this.data.goods
    const shippingCarInfo = this.data.shippingCarInfo
    if (!categories) {
      return
    }
    if (!goods) {
      return
    }
    categories.forEach(ele => {
      ele.badge = 0
    })
    goods.forEach(ele => {
      ele.badge = 0
    })
    if (shippingCarInfo) {
      shippingCarInfo.items.forEach(ele => {
        if (ele.categoryId) {
          const category = categories.find(a => {
            return a.id == ele.categoryId
          })
          if (category) {
            category.badge += ele.number
          }
        }
        if (ele.goodsId) {
          const _goods = goods.find(a => {
            return a.id == ele.goodsId
          })
          if (_goods) {
            _goods.badge += ele.number
          }
        }
      })
    }
    this.setData({
      categories,
      goods
    })
  },
  // 标签页切换
  onTabChange(e) {
    this.setData({
      activeTab: e.detail.index
    })
  },

  // 添加推荐商品到购物车
  addRecommendCart(e) {
    const { idx, type } = e.currentTarget.dataset
    const recommendItem = this.data.recommendData[type][idx]
    wx.showLoading({
      title: '',
    })
    const { orderDishesModels } = this.data.orderInfo
    const tempOrder = JSON.parse(JSON.stringify(orderDishesModels))
    const hasIndex = tempOrder.findIndex(item => item.dishesId == recommendItem.id)
    if (hasIndex > -1) {
      tempOrder[hasIndex].dishesNum += 1
    } else {
      tempOrder.push({
        dishesNum: 1,
        dishesId: recommendItem.id,
        dishesPrice: recommendItem.dishesPrice
      })
    }
    this.sendCart(tempOrder)
  },

  goGoodsDetail(e) {
    const index = e.currentTarget.dataset.idx
    const goodsId = this.data.goods[index].id
    wx.navigateTo({
      url: '/pages/goods-details/index?id=' + goodsId,
    })
  },
  async _goodsTimesSchedule(goodsId) {
    const res = await WXAPI.goodsTimesSchedule(goodsId, '') // todo sku
    if (res.code == 0) {
      const goodsTimesSchedule = res.data
      res.data.forEach(ele => {
        ele.active = false
      })
      goodsTimesSchedule[0].active = true
      goodsTimesSchedule[0].items[0].active = true
      this.setData({
        goodsTimesSchedule
      })
      this.calculateGoodsPrice()
    } else {
      this.setData({
        goodsTimesSchedule: null
      })
    }
  },
  async skuClick3(e) {
    const propertyindex = e.currentTarget.dataset.idx1
    const propertychildindex = e.currentTarget.dataset.idx2

    const goodsTimesSchedule = this.data.goodsTimesSchedule
    const property = goodsTimesSchedule[propertyindex]
    const child = property.items[propertychildindex]
    if (child.stores <= 0) {
      wx.showToast({
        title: '已售罄',
        icon: 'none'
      })
      return
    }
    goodsTimesSchedule.forEach(a => {
      a.active = false
      a.items.forEach(b => {
        b.active = false
      })
    })
    property.active = true
    child.active = true
    this.setData({
      goodsTimesSchedule
    })
    this.calculateGoodsPrice()
  },
})
