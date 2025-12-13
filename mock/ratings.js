// Mock数据：菜品评价相关
const mockRatingsData = {
  // 评价统计数据
  ratingSummary: {
    averageScore: 4.6,
    totalRatings: 128,
    fiveStar: 85,
    fourStar: 28,
    threeStar: 10,
    twoStar: 3,
    oneStar: 2,
    tags: [
      { name: '味道很棒', count: 92 },
      { name: '分量足', count: 76 },
      { name: '上菜快', count: 68 },
      { name: '服务好', count: 56 },
      { name: '环境不错', count: 48 }
    ]
  },

  // 评价列表
  ratingList: [
    {
      id: 1,
      userId: 'user1',
      userName: '张三',
      avatar: '/images/avatar/default1.png',
      score: 5,
      comment: '味道非常好，尤其是红烧肉，肥而不腻，强烈推荐！',
      images: [
        '/images/dishes/comment1-1.jpg',
        '/images/dishes/comment1-2.jpg'
      ],
      createTime: '2024-01-15 18:30:00',
      reply: {
        content: '感谢您的认可！我们会继续努力做好菜品和服务。',
        time: '2024-01-16 09:20:00'
      }
    },
    {
      id: 2,
      userId: 'user2',
      userName: '李四',
      avatar: '/images/avatar/default2.png',
      score: 4,
      comment: '菜品味道还可以，就是上菜速度有点慢，希望改进。',
      images: [],
      createTime: '2024-01-14 20:15:00',
      reply: null
    },
    {
      id: 3,
      userId: 'user3',
      userName: '王五',
      avatar: '/images/avatar/default3.png',
      score: 5,
      comment: '环境优雅，服务周到，菜品精致美味，非常满意的一次用餐体验！',
      images: [
        '/images/dishes/comment3-1.jpg',
        '/images/dishes/comment3-2.jpg',
        '/images/dishes/comment3-3.jpg'
      ],
      createTime: '2024-01-13 12:45:00',
      reply: {
        content: '感谢您的肯定！您的满意是我们最大的动力。',
        time: '2024-01-13 15:30:00'
      }
    },
    {
      id: 4,
      userId: 'user4',
      userName: '赵六',
      avatar: '/images/avatar/default4.png',
      score: 3,
      comment: '菜品味道一般，价格有点偏高，性价比不是很高。',
      images: [],
      createTime: '2024-01-12 19:20:00',
      reply: {
        content: '非常抱歉未能让您满意！我们会反思改进，期待您的再次光临。',
        time: '2024-01-13 10:15:00'
      }
    },
    {
      id: 5,
      userId: 'user5',
      userName: '孙七',
      avatar: '/images/avatar/default5.png',
      score: 5,
      comment: '朋友推荐过来的，果然名不虚传！特别喜欢他们家的海鲜，新鲜又美味！',
      images: [
        '/images/dishes/comment5-1.jpg'
      ],
      createTime: '2024-01-11 17:50:00',
      reply: null
    }
  ],

  // 订单菜品评价数据 - 根据订单ID返回
  getOrderDishesForRating: function(orderId) {
    // 模拟不同订单的菜品数据
    const orderDishesMap = {
      '1': [
        {
          id: 101,
          name: '红烧肉',
          img: '/images/dishes/hongshaorou.jpg',
          price: 48.0,
          quantity: 1,
          rated: false // 是否已评价
        },
        {
          id: 102,
          name: '清蒸鲈鱼',
          img: '/images/dishes/qingzhengluyu.jpg',
          price: 68.0,
          quantity: 1,
          rated: false
        },
        {
          id: 103,
          name: '蒜蓉西兰花',
          img: '/images/dishes/xihualanhua.jpg',
          price: 22.0,
          quantity: 1,
          rated: false
        }
      ],
      '2': [
        {
          id: 201,
          name: '北京烤鸭',
          img: '/images/dishes/kaoya.jpg',
          price: 128.0,
          quantity: 1,
          rated: false
        },
        {
          id: 202,
          name: '宫保鸡丁',
          img: '/images/dishes/gongbaojiding.jpg',
          price: 32.0,
          quantity: 1,
          rated: false
        },
        {
          id: 203,
          name: '水煮鱼',
          img: '/images/dishes/shuizhuyu.jpg',
          price: 58.0,
          quantity: 1,
          rated: false
        },
        {
          id: 204,
          name: '麻婆豆腐',
          img: '/images/dishes/mapodoufu.jpg',
          price: 18.0,
          quantity: 1,
          rated: false
        }
      ]
    };

    // 如果找不到对应订单，返回默认菜品数据
    return orderDishesMap[orderId] || [
      {
        id: 999,
        name: '招牌菜',
        img: '/images/dishes/default.jpg',
        price: 88.0,
        quantity: 1,
        rated: false
      }
    ];
  },

  // 提交评价后的返回数据
  submitRatingResponse: {
    code: '0000',
    message: '评价成功',
    data: {
      rewardPoints: 100, // 获得的积分奖励
      orderId: '1',
      ratingId: Date.now() // 评价ID
    }
  },

  // 获取菜品的评价统计
  getDishRatingSummary: function(dishId) {
    // 模拟不同菜品的评价统计
    const dishRatingMap = {
      '101': { // 红烧肉
        averageScore: 4.8,
        totalRatings: 356,
        fiveStar: 289,
        fourStar: 56,
        threeStar: 8,
        twoStar: 2,
        oneStar: 1
      },
      '102': { // 清蒸鲈鱼
        averageScore: 4.6,
        totalRatings: 287,
        fiveStar: 201,
        fourStar: 68,
        threeStar: 14,
        twoStar: 3,
        oneStar: 1
      },
      '201': { // 北京烤鸭
        averageScore: 4.9,
        totalRatings: 523,
        fiveStar: 456,
        fourStar: 61,
        threeStar: 5,
        twoStar: 1,
        oneStar: 0
      }
    };

    // 如果找不到对应菜品，返回默认统计数据
    return dishRatingMap[dishId] || {
      averageScore: 4.5,
      totalRatings: 100,
      fiveStar: 60,
      fourStar: 25,
      threeStar: 10,
      twoStar: 3,
      oneStar: 2
    };
  },

  // 获取菜品的评价列表
  getDishRatings: function(dishId, page = 1, size = 10) {
    // 模拟菜品评价列表 - 从总的评价列表中随机选择一些
    const allRatings = this.ratingList;
    const startIndex = (page - 1) * size;
    const endIndex = startIndex + size;

    // 随机选择一些评价作为该菜品的评价
    const dishRatings = [];
    const selectedIndexes = new Set();

    while (dishRatings.length < size && selectedIndexes.size < allRatings.length) {
      const randomIndex = Math.floor(Math.random() * allRatings.length);
      if (!selectedIndexes.has(randomIndex)) {
        selectedIndexes.add(randomIndex);
        // 复制评价对象并添加菜品ID
        const rating = Object.assign({}, allRatings[randomIndex]);
        rating.dishId = dishId;
        dishRatings.push(rating);
      }
    }

    return {
      records: dishRatings,
      total: allRatings.length,
      current: page,
      size: size
    };
  }
};

module.exports = mockRatingsData;
