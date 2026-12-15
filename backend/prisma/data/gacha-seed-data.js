/**
 * Curated Gacha Wiki dataset for Otaku Hub:
 * 1. Arknights: Endfield
 * 2. Uma Musume: Pretty Derby
 * 3. Honkai: Star Rail
 */
export const GACHA_SEED_DATA = [
  {
    slug: 'arknights-endfield',
    name: 'Arknights: Endfield',
    logoUrl:
      'https://ui-avatars.com/api/?name=AE&background=E5A910&color=1A1423&size=256&bold=true',
    accentColor: '#E5A910',
    description:
      'RPG hành động chiến thuật thời gian thực lấy bối cảnh hành tinh Talos-II của Endfield Industries. Xây dựng đội hình 4 Đặc vụ kết hợp combo nguyên tố.',
    characters: [
      {
        name: 'Endministrator',
        rarity: 6,
        element: 'Physical',
        weaponType: 'Sword',
        role: 'Guard',
        avatarUrl:
          'https://ui-avatars.com/api/?name=EN&background=E5A910&color=1A1423&size=256&bold=true',
        splashArtUrl:
          'https://ui-avatars.com/api/?name=Endministrator&background=2B261C&color=F5C518&size=512&bold=true',
        lore: 'Người đứng đầu huyền thoại của Endfield Industries, vừa thức tỉnh sau giấc ngủ dài để dẫn dắt các Đặc vụ tái thiết Talos-II và giải mã nguồn gốc Originium.',
        stats: {
          baseHp: 8420,
          baseAtk: 1085,
          baseDef: 510,
          extraStats: {
            'Main Stat': 'Agility / Strength',
            'Crit Rate': '15%',
            'Crit DMG': '150%',
            'Recommended Weapon': 'Grand Vision / Eminent Repute',
            'Recommended Set': 'Swordmancer 3pc (Physical Burst)',
          },
          skills: [
            {
              type: 'Basic ATK',
              name: 'Destructive Sequence',
              description:
                'Tung chuỗi 5 đòn kiếm liên hoàn gây sát thương Vật lý; đòn kết thúc tích điểm Stagger lớn lên kẻ địch.',
            },
            {
              type: 'Battle Skill',
              name: 'Constructive Sequence',
              description:
                'Lao tới chém mạnh gây sát thương Vật lý và gắn ấn Originium Crystal, kích nổ khi đồng đội tung Combo Skill.',
            },
            {
              type: 'Combo Skill',
              name: 'Sealing Sequence',
              description:
                'Kích hoạt khi kẻ địch bị Phá giáp hoặc chịu trạng thái Bất lợi, tạo kết tinh phong ấn và cộng dồn sát thương nổ.',
            },
            {
              type: 'Ultimate',
              name: 'Bombardment Sequence',
              description:
                'Triệu hồi chùm kiếm Originium giáng xuống diện rộng gây sát thương Vật lý bùng nổ và kích hoạt toàn bộ kết tinh.',
            },
          ],
        },
      },
      {
        name: 'Perlica',
        rarity: 5,
        element: 'Electric',
        weaponType: 'Arts Unit',
        role: 'Caster',
        avatarUrl:
          'https://ui-avatars.com/api/?name=PL&background=3A86FF&color=FFFFFF&size=256&bold=true',
        splashArtUrl:
          'https://ui-avatars.com/api/?name=Perlica&background=1C2840&color=8ECAE6&size=512&bold=true',
        lore: 'Giám sát viên điều hành tại Endfield Industries, điềm tĩnh và quyết đoán, là người đồng hành tin cậy nhất của Endministrator trên chiến trường.',
        stats: {
          baseHp: 6950,
          baseAtk: 1010,
          baseDef: 420,
          extraStats: {
            'Main Stat': 'Intellect',
            'Arts Intensity': '+28%',
            'Crit Rate': '10%',
            'Recommended Weapon': 'Stanza of Memorials',
            'Recommended Set': 'Pulser Labs 3pc (Electric Infliction)',
          },
          skills: [
            {
              type: 'Basic ATK',
              name: 'Protocol Alpha',
              description:
                'Bắn 4 đợt xung năng lượng Điện từ xa gây sát thương Nghệ thuật Điện.',
            },
            {
              type: 'Battle Skill',
              name: 'Protocol Omega: Strike',
              description:
                'Triệu hồi tia sét định hướng gây sát thương Điện diện nhỏ và áp dụng Electric Infliction.',
            },
            {
              type: 'Combo Skill',
              name: 'Protocol Theta: Chain',
              description:
                'Phóng luồng điện lan truyền qua các mục tiêu đã dính ấn nguyên tố, kích hoạt trạng thái Electrification tăng sát thương Nghệ thuật.',
            },
            {
              type: 'Ultimate',
              name: 'Protocol Epsilon: 70.41K',
              description:
                'Gọi cột sét khổng lồ giáng xuống khu vực chỉ định gây sát thương Điện cực lớn.',
            },
          ],
        },
      },
      {
        name: 'Chen Qianyu',
        rarity: 5,
        element: 'Physical',
        weaponType: 'Sword',
        role: 'Guard',
        avatarUrl:
          'https://ui-avatars.com/api/?name=CQ&background=E63946&color=FFFFFF&size=256&bold=true',
        splashArtUrl:
          'https://ui-avatars.com/api/?name=Chen+Qianyu&background=3A1C24&color=FF8FAB&size=512&bold=true',
        lore: 'Nữ kiếm sĩ nhiệt huyết xuất thân từ dòng dõi võ gia Viêm Quốc, chuyên trị các pha đột kích tốc độ cao và phá vỡ thế thủ của kẻ địch.',
        stats: {
          baseHp: 7680,
          baseAtk: 995,
          baseDef: 465,
          extraStats: {
            'Main Stat': 'Agility',
            'Crit Rate': '12%',
            'Stagger Efficiency': '+20%',
            'Recommended Weapon': 'Sundering Steel',
            'Recommended Set': 'Aburrey Legacy 3pc (Combo Boost)',
          },
          skills: [
            {
              type: 'Basic ATK',
              name: 'Soaring Edge',
              description:
                'Chuỗi 5 đường kiếm nhanh linh hoạt gây sát thương Vật lý liên tục.',
            },
            {
              type: 'Battle Skill',
              name: 'Ascending Strike',
              description:
                'Hất tung mục tiêu bằng nhát chém ngược gây sát thương Vật lý và áp dụng trạng thái Lift.',
            },
            {
              type: 'Combo Skill',
              name: 'Soar to the Stars',
              description:
                'Lập tức áp sát kẻ địch vừa chịu Vulnerable để tung liên hoàn kiếm và cộng thêm tầng Phá giáp.',
            },
            {
              type: 'Ultimate',
              name: 'Blade Gale',
              description:
                'Tung 7 đường kiếm chớp nhoáng xuyên phá hàng ngũ địch, kết thúc bằng cú chém kết liễu sát thương cao.',
            },
          ],
        },
      },
      {
        name: 'Laevatain',
        rarity: 6,
        element: 'Heat',
        weaponType: 'Sword',
        role: 'Striker',
        avatarUrl:
          'https://ui-avatars.com/api/?name=LV&background=FF5A36&color=FFFFFF&size=256&bold=true',
        splashArtUrl:
          'https://ui-avatars.com/api/?name=Laevatain&background=3B1712&color=FF7F50&size=512&bold=true',
        lore: 'Chiến binh bí ẩn mang thanh cự kiếm rực lửa dung nham, sở hữu sức mạnh Hỏa nguyên tố đủ sức thiêu rụi toàn bộ chiến tuyến.',
        stats: {
          baseHp: 8250,
          baseAtk: 1180,
          baseDef: 475,
          extraStats: {
            'Main Stat': 'Intellect / Strength',
            'Heat DMG Bonus': '+24%',
            'Crit Rate': '18%',
            'Recommended Weapon': 'Forgeborn Scathe',
            'Recommended Set': 'Hot Work 3pc (Combustion Hypercarry)',
          },
          skills: [
            {
              type: 'Basic ATK',
              name: 'Flaming Cinders',
              description:
                'Vung kiếm rực lửa gây sát thương Hỏa và tích tụ điểm Melting Flame.',
            },
            {
              type: 'Battle Skill',
              name: 'Smouldering Fire',
              description:
                'Triệu hồi lưỡi lửa quét ngang thiêu đốt kẻ địch; khi đủ tầng Melting Flame sẽ kích nổ Combustion diện rộng.',
            },
            {
              type: 'Combo Skill',
              name: 'Seethe',
              description:
                'Bùng phát cột dung nham dưới chân kẻ địch đang bị Combustion hoặc Corrosion.',
            },
            {
              type: 'Ultimate',
              name: 'Twilight',
              description:
                'Giải phóng toàn bộ sức mạnh cự kiếm, cường hóa mọi đòn đánh thường thành đòn chém Hỏa tầm rộng với sát thương cực đại.',
            },
          ],
        },
      },
      {
        name: 'Gilberta',
        rarity: 6,
        element: 'Nature',
        weaponType: 'Arts Unit',
        role: 'Supporter',
        avatarUrl:
          'https://ui-avatars.com/api/?name=GB&background=52B788&color=FFFFFF&size=256&bold=true',
        splashArtUrl:
          'https://ui-avatars.com/api/?name=Gilberta&background=173428&color=80ED99&size=512&bold=true',
        lore: 'Đặc vụ điều khiển trọng lực thông minh và ấm áp, nổi tiếng với khả năng gom quái, giảm trọng lực và khuếch đại sát thương cho toàn đội.',
        stats: {
          baseHp: 7420,
          baseAtk: 960,
          baseDef: 450,
          extraStats: {
            'Main Stat': 'Will / Intellect',
            'Ultimate Gain': '+22%',
            'Team Buff': 'Arts Fragility +25%',
            'Recommended Weapon': 'Delivery Guaranteed',
            'Recommended Set': 'Eternal Xiranite 3pc (Team Buffer)',
          },
          skills: [
            {
              type: 'Basic ATK',
              name: 'Gravity Pulse',
              description:
                'Bắn cầu trọng lực gây sát thương Tự nhiên và hồi năng lượng kỹ năng.',
            },
            {
              type: 'Battle Skill',
              name: 'Arcane Staff: Gravity Mode',
              description:
                'Tạo hố trọng lực hút toàn bộ kẻ địch về tâm và gây sát thương Tự nhiên.',
            },
            {
              type: 'Combo Skill',
              name: 'Matrix Displacement',
              description:
                'Nâng bổng kẻ địch đã dính phản ứng nguyên tố, áp dụng trạng thái Lift và tạo khoảng trống cho DPS xả chiêu.',
            },
            {
              type: 'Ultimate',
              name: 'Gravity Field',
              description:
                'Mở trường trọng lực bất thường làm chậm kẻ địch và tăng mạnh sát thương Nghệ thuật nhận vào.',
            },
          ],
        },
      },
      {
        name: 'Ember',
        rarity: 6,
        element: 'Heat',
        weaponType: 'Great Sword',
        role: 'Defender',
        avatarUrl:
          'https://ui-avatars.com/api/?name=EM&background=D97706&color=FFFFFF&size=256&bold=true',
        splashArtUrl:
          'https://ui-avatars.com/api/?name=Ember&background=332010&color=FBBF24&size=512&bold=true',
        lore: 'Hiệp sĩ kiên trung của Hội Hiệp sĩ phương Bắc, luôn đứng mũi chịu sào với thanh trọng kiếm khổng lồ và lớp khiên bảo vệ đồng đội.',
        stats: {
          baseHp: 10950,
          baseAtk: 890,
          baseDef: 760,
          extraStats: {
            'Main Stat': 'Strength / Will',
            'Shield Strength': '+30%',
            'HP Bonus': '+25%',
            'Recommended Weapon': 'Thunderberge',
            'Recommended Set': 'LYNX 3pc (Shield & Sustain)',
          },
          skills: [
            {
              type: 'Basic ATK',
              name: 'Sword Art of Assault',
              description:
                'Vung trọng kiếm chém mạnh 4 nhịp gây sát thương Vật lý và tích Stagger cao.',
            },
            {
              type: 'Battle Skill',
              name: 'Forward March',
              description:
                'Nhảy bổ đập kiếm xuống mặt đất gây sát thương Hỏa diện rộng và đánh ngã mục tiêu.',
            },
            {
              type: 'Combo Skill',
              name: 'Frontline Support',
              description:
                'Tự động phản kích khi đồng đội trúng đòn, gây sát thương Hỏa đồng thời hồi HP cho Đặc vụ đang điều khiển.',
            },
            {
              type: 'Ultimate',
              name: 'Re-Ignited Oath',
              description:
                'Đập vỡ mặt đất gây sát thương Hỏa và tạo lớp Khiên dày dựa trên HP tối đa cho toàn bộ đội hình.',
            },
          ],
        },
      },
      {
        name: 'Snowshine',
        rarity: 5,
        element: 'Cryo',
        weaponType: 'Great Sword',
        role: 'Defender',
        avatarUrl:
          'https://ui-avatars.com/api/?name=SN&background=4CC9F0&color=1A1423&size=256&bold=true',
        splashArtUrl:
          'https://ui-avatars.com/api/?name=Snowshine&background=132B3A&color=90E0EF&size=512&bold=true',
        lore: 'Chuyên gia cứu hộ vùng cực bắc Talos-II, sử dụng tấm khiên băng giá để phản đòn và che chở đồng đội khỏi bão tuyết lẫn quái vật.',
        stats: {
          baseHp: 9820,
          baseAtk: 810,
          baseDef: 715,
          extraStats: {
            'Main Stat': 'Strength / Will',
            'Cryo Infliction': 'High',
            'Damage Reduction': '35% while guarding',
            'Recommended Weapon': 'Finishing Call',
            'Recommended Set': 'LYNX 3pc (Guard Counter)',
          },
          skills: [
            {
              type: 'Basic ATK',
              name: 'Snowfall Strike',
              description: 'Chuỗi 3 đòn trọng kiếm gây sát thương Vật lý.',
            },
            {
              type: 'Battle Skill',
              name: 'Saturated Defense',
              description:
                'Giơ khiên chống đỡ sát thương; nếu chặn trúng đòn địch sẽ phản công gây sát thương Băng và gắn Cryo Infliction.',
            },
            {
              type: 'Combo Skill',
              name: 'Polar Rescue',
              description:
                'Ném bộ tiếp tế cứu thương hồi máu liên tục khi đồng đội xuống dưới 60% HP.',
            },
            {
              type: 'Ultimate',
              name: 'Frigid Snowfield',
              description:
                'Gọi bão tuyết đóng băng kẻ địch trong vùng ảnh hưởng, gây sát thương Băng và hiệu ứng Solidification.',
            },
          ],
        },
      },
      {
        name: 'Wulfgard',
        rarity: 5,
        element: 'Heat',
        weaponType: 'Handcannon',
        role: 'Caster',
        avatarUrl:
          'https://ui-avatars.com/api/?name=WG&background=B91C1C&color=FFFFFF&size=256&bold=true',
        splashArtUrl:
          'https://ui-avatars.com/api/?name=Wulfgard&background=2C1414&color=FCA5A5&size=512&bold=true',
        lore: 'Lính đánh thuê giàu kinh nghiệm từ vùng đất hoang dã, thiện xạ với cặp súng lục nguyên tố Hỏa và bản năng sinh tồn sắc bén.',
        stats: {
          baseHp: 7210,
          baseAtk: 1035,
          baseDef: 435,
          extraStats: {
            'Main Stat': 'Strength / Agility',
            'Crit Rate': '14%',
            'Heat Synergy': 'Combustion Detonator',
            'Recommended Weapon': 'Clannibal',
            'Recommended Set': 'Hot Work 3pc (Sub-DPS)',
          },
          skills: [
            {
              type: 'Basic ATK',
              name: 'Rapid Fire',
              description:
                'Xả 4 loạt đạn tầm trung gây sát thương Hỏa liên tục.',
            },
            {
              type: 'Battle Skill',
              name: 'Thermite Tracers',
              description:
                'Bắn đạn nhiệt áp gây sát thương Hỏa và gắn Heat Infliction nhanh.',
            },
            {
              type: 'Combo Skill',
              name: 'Frag Grenade: Beta',
              description:
                'Ném lựu đạn nhiệt ngay khi kẻ địch dính ấn nguyên tố, mở chuỗi Combustion ổn định.',
            },
            {
              type: 'Ultimate',
              name: 'Wolven Fury',
              description:
                'Tạo cơn bão đạn lửa bao phủ diện rộng gây sát thương Hỏa dồn dập và cưỡng chế kích hoạt Combustion.',
            },
          ],
        },
      },
    ],
  },
  {
    slug: 'uma-musume',
    name: 'Uma Musume: Pretty Derby',
    logoUrl:
      'https://ui-avatars.com/api/?name=UM&background=58B947&color=FFFFFF&size=256&bold=true',
    accentColor: '#58B947',
    description:
      'Tựa game huấn luyện và đua ngựa idol đình đám của Cygames. Tra cứu chỉ số Speed/Stamina/Power, chiến thuật chạy (Style) và kỹ năng Unique của các Uma Musume.',
    characters: [
      {
        name: 'Special Week',
        rarity: 3,
        element: 'Medium / Long',
        weaponType: 'Pace Chaser',
        role: 'Turf All-Rounder',
        avatarUrl:
          'https://ui-avatars.com/api/?name=SW&background=9B5DE5&color=FFFFFF&size=256&bold=true',
        splashArtUrl:
          'https://ui-avatars.com/api/?name=Special+Week&background=2D1B4E&color=E0AAFF&size=512&bold=true',
        lore: 'Cô gái tràn đầy nhiệt huyết từ Hokkaido mang ước mơ trở thành Uma Musume số 1 Nhật Bản, giữ lời hứa với hai người mẹ yêu quý.',
        stats: {
          baseHp: 1080,
          baseAtk: 1180,
          baseDef: 1020,
          extraStats: {
            'Growth Bonus': 'Stamina +20%, Wit +10%',
            Surface: 'Turf A',
            Distance: 'Medium A / Long A / Mile C',
            'Guts / Wit': '780 / 920',
            'Recommended Deck': '3 Speed + 2 Stamina + 1 Wit',
          },
          skills: [
            {
              type: 'Unique Skill',
              name: 'Shooting Star',
              description:
                'Tăng mạnh tốc độ khi vượt mặt đối thủ ở giai đoạn cuối đường đua (Final Corner / Straight).',
            },
            {
              type: 'Gold Skill',
              name: 'Gourmand',
              description:
                'Hồi phục lượng Stamina lớn ở giữa chặng đua khi chạy theo chiến thuật Pace Chaser.',
            },
            {
              type: 'Gold Skill',
              name: 'In Body and Mind',
              description:
                'Bứt tốc cực mạnh trên đoạn đường thẳng cuối cùng để cán đích.',
            },
          ],
        },
      },
      {
        name: 'Silence Suzuka',
        rarity: 3,
        element: 'Mile / Medium',
        weaponType: 'Front Runner',
        role: 'Escape Sprinter',
        avatarUrl:
          'https://ui-avatars.com/api/?name=SS&background=38B000&color=FFFFFF&size=256&bold=true',
        splashArtUrl:
          'https://ui-avatars.com/api/?name=Silence+Suzuka&background=143318&color=9EF01A&size=512&bold=true',
        lore: 'Thiên tài dẫn đầu với bước chạy thanh thoát như cơn gió, luôn khao khát ngắm nhìn khung cảnh phía trước khi không một ai đuổi kịp.',
        stats: {
          baseHp: 940,
          baseAtk: 1200,
          baseDef: 1050,
          extraStats: {
            'Growth Bonus': 'Speed +20%, Guts +10%',
            Surface: 'Turf A',
            Distance: 'Mile A / Medium A / Sprint D',
            'Guts / Wit': '760 / 980',
            'Recommended Deck': '3 Speed + 2 Wit + 1 Power/Stamina',
          },
          skills: [
            {
              type: 'Unique Skill',
              name: 'View from the Lead Is Mine!',
              description:
                'Khi dẫn đầu cách biệt ở nửa sau đường đua, tăng mạnh tốc độ để bỏ xa hoàn toàn nhóm bám đuổi.',
            },
            {
              type: 'Gold Skill',
              name: 'Concentration',
              description:
                'Giảm thiểu tối đa khả năng xuất phát chậm (Late Start), đảm bảo chiếm vị trí số 1 ngay từ đầu.',
            },
            {
              type: 'Gold Skill',
              name: 'Unrestrained',
              description:
                'Tăng gia tốc bùng nổ tại khúc cua cuối cùng khi đang giữ vị trí dẫn đầu.',
            },
          ],
        },
      },
      {
        name: 'Tokai Teio',
        rarity: 3,
        element: 'Medium',
        weaponType: 'Pace Chaser',
        role: 'Final Straight Ace',
        avatarUrl:
          'https://ui-avatars.com/api/?name=TT&background=2563EB&color=FFFFFF&size=256&bold=true',
        splashArtUrl:
          'https://ui-avatars.com/api/?name=Tokai+Teio&background=172554&color=93C5FD&size=512&bold=true',
        lore: 'Ngôi sao năng động ngưỡng mộ hội trưởng Symboli Rudolf, nổi tiếng với điệu nhảy Teio Step dẻo dai và nghị lực vượt qua chấn thương.',
        stats: {
          baseHp: 1020,
          baseAtk: 1190,
          baseDef: 1040,
          extraStats: {
            'Growth Bonus': 'Speed +20%, Stamina +10%',
            Surface: 'Turf A',
            Distance: 'Medium A / Long B',
            'Guts / Wit': '790 / 930',
            'Recommended Deck': '3 Speed + 2 Stamina + 1 Wit',
          },
          skills: [
            {
              type: 'Unique Skill',
              name: 'Sky-High Teio Step',
              description:
                'Khi áp sát đối thủ trên đường thẳng cuối cùng, kích hoạt bước chạy thần tốc vượt lên ngoạn mục.',
            },
            {
              type: 'Gold Skill',
              name: 'Lightning Step',
              description:
                'Cải thiện tầm nhìn và khả năng chuyển làn mượt mà ở giữa chặng Trung bình.',
            },
            {
              type: 'Gold Skill',
              name: 'Rushing Gale!',
              description:
                'Tăng gia tốc tức thì trên đoạn đường thẳng để bứt phá.',
            },
          ],
        },
      },
      {
        name: 'Gold Ship',
        rarity: 2,
        element: 'Medium / Long',
        weaponType: 'End Closer',
        role: 'Stamina Sweeper',
        avatarUrl:
          'https://ui-avatars.com/api/?name=GS&background=E63946&color=FFFFFF&size=256&bold=true',
        splashArtUrl:
          'https://ui-avatars.com/api/?name=Gold+Ship&background=3B151B&color=FFCCD5&size=512&bold=true',
        lore: 'Cây hài khó đoán nhất học viện Tracen nhưng lại là quái vật đường dài thực thụ, thường giữ sức ở cuối đoàn rồi tăng tốc càn quét tất cả.',
        stats: {
          baseHp: 1180,
          baseAtk: 1160,
          baseDef: 1120,
          extraStats: {
            'Growth Bonus': 'Stamina +20%, Power +10%',
            Surface: 'Turf A',
            Distance: 'Medium A / Long A',
            'Guts / Wit': '740 / 850',
            'Recommended Deck': '3 Speed + 2 Stamina + 1 Power',
          },
          skills: [
            {
              type: 'Unique Skill',
              name: 'Warning Shot!',
              description:
                'Từ nửa sau đường đua khi ở nửa cuối đoàn, tăng tốc độ đều đặn trong thời gian rất dài để leo top.',
            },
            {
              type: 'Gold Skill',
              name: 'Go-Home Specialist',
              description:
                'Hồi lượng Stamina cực lớn khi xuống dốc — cực kỳ bá đạo trên các trường đua đường dài.',
            },
            {
              type: 'Gold Skill',
              name: 'No Stopping Me!',
              description:
                'Tăng mạnh gia tốc khi bị chặn phía trước ở giai đoạn cuối chặng đua.',
            },
          ],
        },
      },
      {
        name: 'Oguri Cap',
        rarity: 3,
        element: 'Mile / Dirt',
        weaponType: 'Pace Chaser',
        role: 'Versatile Carry',
        avatarUrl:
          'https://ui-avatars.com/api/?name=OC&background=64748B&color=FFFFFF&size=256&bold=true',
        splashArtUrl:
          'https://ui-avatars.com/api/?name=Oguri+Cap&background=1E293B&color=E2E8F0&size=512&bold=true',
        lore: '“Quái vật xám” đến từ Kasamatsu với sức ăn vô địch và khả năng chinh phục cả đường cỏ lẫn đường đất (Dirt) xuất sắc bậc nhất.',
        stats: {
          baseHp: 1010,
          baseAtk: 1200,
          baseDef: 1140,
          extraStats: {
            'Growth Bonus': 'Speed +20%, Power +10%',
            Surface: 'Turf A / Dirt B',
            Distance: 'Mile A / Medium A / Long B',
            'Guts / Wit': '770 / 910',
            'Recommended Deck': '3 Speed + 2 Wit + 1 Power',
          },
          skills: [
            {
              type: 'Unique Skill',
              name: 'Triumphant Pulse',
              description:
                'Khi còn 200m cuối cùng và nằm trong top 2–5, bung toàn lực bứt tốc cực mạnh tới vạch đích.',
            },
            {
              type: 'Gold Skill',
              name: 'Gourmand',
              description:
                'Hồi phục Stamina giữa chặng cực ổn định cho chiến thuật Pace Chaser.',
            },
            {
              type: 'Gold Skill',
              name: 'Furious Feat',
              description:
                'Tăng mạnh gia tốc ở giai đoạn cuối trên các đường đua Mile.',
            },
          ],
        },
      },
      {
        name: 'Mejiro McQueen',
        rarity: 3,
        element: 'Medium / Long',
        weaponType: 'Pace Chaser',
        role: 'Long Distance Queen',
        avatarUrl:
          'https://ui-avatars.com/api/?name=MM&background=A855F7&color=FFFFFF&size=256&bold=true',
        splashArtUrl:
          'https://ui-avatars.com/api/?name=Mejiro+McQueen&background=2E1065&color=E9D5FF&size=512&bold=true',
        lore: 'Tiểu thư thanh lịch của danh gia Mejiro với niềm kiêu hãnh bền bỉ trên các chặng đua trường kỳ và tình yêu bất tận với bóng chày cùng đồ ngọt.',
        stats: {
          baseHp: 1160,
          baseAtk: 1170,
          baseDef: 1010,
          extraStats: {
            'Growth Bonus': 'Stamina +20%, Wit +10%',
            Surface: 'Turf A',
            Distance: 'Medium A / Long A',
            'Guts / Wit': '760 / 940',
            'Recommended Deck': '3 Speed + 2 Stamina + 1 Wit',
          },
          skills: [
            {
              type: 'Unique Skill',
              name: 'The Duty of Dignity Calls',
              description:
                'Tăng tốc mạnh ở khúc cua cuối cùng khi đang bám sát hoặc dẫn đầu đoàn đua.',
            },
            {
              type: 'Gold Skill',
              name: 'Cooldown',
              description:
                'Hồi phục Stamina dồi dào trên đoạn đường thẳng ở các giải Long Distance.',
            },
            {
              type: 'Gold Skill',
              name: 'Spring Runner',
              description:
                'Tăng chỉ số Speed trên các chặng đua mùa Xuân như Tenno Sho (Spring).',
            },
          ],
        },
      },
      {
        name: 'Rice Shower',
        rarity: 3,
        element: 'Long',
        weaponType: 'Pace Chaser',
        role: 'Debuff & Stayer',
        avatarUrl:
          'https://ui-avatars.com/api/?name=RS&background=4338CA&color=FFFFFF&size=256&bold=true',
        splashArtUrl:
          'https://ui-avatars.com/api/?name=Rice+Shower&background=1E1B4B&color=C7D2FE&size=512&bold=true',
        lore: 'Cô bé nhút nhát nhưng sở hữu ý chí sắt đá, nỗ lực không ngừng để mang lại nụ cười cho mọi người với danh hiệu “Bông hồng đen” bất khuất.',
        stats: {
          baseHp: 1150,
          baseAtk: 1140,
          baseDef: 1030,
          extraStats: {
            'Growth Bonus': 'Stamina +10%, Guts +20%',
            Surface: 'Turf A',
            Distance: 'Medium A / Long A',
            'Guts / Wit': '880 / 890',
            'Recommended Deck': '3 Speed + 2 Stamina + 1 Power',
          },
          skills: [
            {
              type: 'Unique Skill',
              name: 'Blue Rose Closer',
              description:
                'Khi vượt đối thủ trên đường thẳng cuối cùng, giải phóng quyết tâm mạnh mẽ tăng vọt tốc độ.',
            },
            {
              type: 'Gold Skill',
              name: 'Swinging Maestro',
              description:
                'Kỹ năng hồi Stamina hàng đầu tại khúc cua, giúp Rice Shower bền sức suốt 3200m.',
            },
            {
              type: 'Gold Skill',
              name: 'Stamina Eater',
              description:
                'Hấp thụ một phần thể lực từ các đối thủ chạy phía trước trên chặng Đường dài.',
            },
          ],
        },
      },
      {
        name: 'Kitasan Black',
        rarity: 3,
        element: 'Medium / Long',
        weaponType: 'Front Runner',
        role: 'Festival Leader',
        avatarUrl:
          'https://ui-avatars.com/api/?name=KB&background=DC2626&color=FFFFFF&size=256&bold=true',
        splashArtUrl:
          'https://ui-avatars.com/api/?name=Kitasan+Black&background=450A0A&color=FECACA&size=512&bold=true',
        lore: 'Uma Musume lễ hội giàu năng lượng, luôn sẵn sàng giúp đỡ bạn bè và dẫn đầu đoàn đua bằng nguồn thể lực phi thường.',
        stats: {
          baseHp: 1140,
          baseAtk: 1200,
          baseDef: 1070,
          extraStats: {
            'Growth Bonus': 'Speed +10%, Stamina +20%',
            Surface: 'Turf A',
            Distance: 'Medium A / Long A',
            'Guts / Wit': '790 / 950',
            'Recommended Deck': '3 Speed + 2 Stamina + 1 Wit',
          },
          skills: [
            {
              type: 'Unique Skill',
              name: 'Win Q.E.D. / Kachidoki Wasshoi!',
              description:
                'Bùng nổ gia tốc & tốc độ ở góc cua cuối khi giữ vị trí Top 1–2 trên các đường đua Medium/Long.',
            },
            {
              type: 'Gold Skill',
              name: 'Professor of Curvature',
              description:
                'Tăng tốc cực hiệu quả mỗi khi vào cua, giữ vững lợi thế dẫn đầu.',
            },
            {
              type: 'Gold Skill',
              name: 'Taking the Lead',
              description:
                'Tăng tốc tức thì ở đầu chặng để chiếm ngôi đầu ngay sau khi rời cổng xuất phát.',
            },
          ],
        },
      },
    ],
  },
  {
    slug: 'honkai-star-rail',
    name: 'Honkai: Star Rail',
    logoUrl:
      'https://ui-avatars.com/api/?name=HSR&background=7B61FF&color=FFFFFF&size=256&bold=true',
    accentColor: '#7B61FF',
    description:
      'RPG chiến thuật theo lượt vũ trụ của HoYoverse. Tra cứu đầy đủ chỉ số cấp 80, Vận Mệnh (Path), Nguyên tố, bộ kỹ năng và Nón Ánh Sáng gợi ý.',
    characters: [
      {
        name: 'Acheron',
        rarity: 5,
        element: 'Lightning',
        weaponType: 'Nihility',
        role: 'Hypercarry DPS',
        avatarUrl:
          'https://ui-avatars.com/api/?name=AC&background=6D28D9&color=FFFFFF&size=256&bold=true',
        splashArtUrl:
          'https://ui-avatars.com/api/?name=Acheron&background=21133A&color=C4B5FD&size=512&bold=true',
        lore: 'Lữ khách tự nhận là Cảnh Binh Thiên Hà với thanh trường đao không bao giờ rút khỏi vỏ trừ khi cần chém đứt cả hư vô.',
        stats: {
          baseHp: 1125,
          baseAtk: 698,
          baseDef: 436,
          extraStats: {
            SPD: '101',
            'Max Energy': '9 Slashed Dream stacks',
            'Crit Target': '80% CR / 180%+ CD',
            'Recommended LC': 'Along the Passing Shore',
            'Recommended Relics': 'Pioneer Diver 4pc + Izumo Gensei 2pc',
          },
          skills: [
            {
              type: 'Basic ATK',
              name: 'Trilateral Wiltcross',
              description: 'Gây sát thương Lôi lên 1 kẻ địch chỉ định.',
            },
            {
              type: 'Skill',
              name: 'Octobolt Flash',
              description:
                'Nhận 1 tầng Slashed Dream và 1 tầng Crimson Knot lên mục tiêu, gây sát thương Lôi lên mục tiêu và kẻ địch lân cận.',
            },
            {
              type: 'Ultimate',
              name: 'Slashed Dream Cries in Red',
              description:
                'Tung 3 nhát Rainblade và 1 nhát Stygian Resurge tiêu thụ Crimson Knot, bỏ qua điểm yếu để bào Sức Bền toàn bộ kẻ địch.',
            },
            {
              type: 'Talent',
              name: 'Atop Rainleaf Hangs Oneness',
              description:
                'Mỗi khi bất kỳ đơn vị nào gắn Debuff lên kẻ địch, Acheron nhận 1 tầng Slashed Dream; đạt 9 tầng có thể kích hoạt Tuyệt Kỹ.',
            },
          ],
        },
      },
      {
        name: 'Firefly',
        rarity: 5,
        element: 'Fire',
        weaponType: 'Destruction',
        role: 'Super Break DPS',
        avatarUrl:
          'https://ui-avatars.com/api/?name=FF&background=F97316&color=FFFFFF&size=256&bold=true',
        splashArtUrl:
          'https://ui-avatars.com/api/?name=Firefly&background=3A1A0D&color=FDBA74&size=512&bold=true',
        lore: 'Thành viên Thợ Săn Stellaron mang bộ giáp chiến đấu SAM, chiến đấu rực cháy để tìm kiếm ý nghĩa thực sự của sự sống.',
        stats: {
          baseHp: 814,
          baseAtk: 523,
          baseDef: 776,
          extraStats: {
            SPD: '104 (+60 in Complete Combustion)',
            'Max Energy': '240',
            'Break Effect Target': '250%+ (360%+ in battle)',
            'Recommended LC': 'Whereabouts Should Dreams Rest',
            'Recommended Relics': 'Iron Cavalry 4pc + Forge of Kalpagni 2pc',
          },
          skills: [
            {
              type: 'Basic ATK',
              name: 'Order: Flare Propulsion',
              description: 'Gây sát thương Hỏa lên 1 kẻ địch.',
            },
            {
              type: 'Skill',
              name: 'Order: Aerial Bombardment',
              description:
                'Tiêu hao 40% HP tối đa để hồi 60% Năng lượng tối đa, ưu tiên hành động và gây sát thương Hỏa.',
            },
            {
              type: 'Ultimate',
              name: 'Fyrefly Type-IV: Complete Combustion',
              description:
                'Bước vào trạng thái Thiêu Đốt Hoàn Toàn, ưu tiên hành động 100%, tăng 60 Tốc độ, cường hóa Chiến Kỹ gắn Điểm Yếu Hỏa và kích hoạt Siêu Phá Vỡ.',
            },
            {
              type: 'Talent',
              name: 'Chrysalid Pyronexus',
              description:
                'HP càng thấp sát thương gánh chịu càng giảm (tối đa 40%), đồng thời tăng mạnh Kháng Hiệu Ứng trong trạng thái Complete Combustion.',
            },
          ],
        },
      },
      {
        name: 'Feixiao',
        rarity: 5,
        element: 'Wind',
        weaponType: 'The Hunt',
        role: 'Follow-Up DPS',
        avatarUrl:
          'https://ui-avatars.com/api/?name=FX&background=10B981&color=FFFFFF&size=256&bold=true',
        splashArtUrl:
          'https://ui-avatars.com/api/?name=Feixiao&background=0B3328&color=6EE7B7&size=512&bold=true',
        lore: 'Thiên Kích Tướng Quân của Tiên Chu Diệu Thanh — Bất Phàm Tướng Quân tinh thông bách binh, nổi tiếng với phong thái phóng khoáng và tốc độ tia chớp.',
        stats: {
          baseHp: 1047,
          baseAtk: 601,
          baseDef: 388,
          extraStats: {
            SPD: '112',
            'Max Energy': '12 Flying Aureus stacks',
            'Crit Target': '90%+ CR / 140%+ CD',
            'Recommended LC': 'I Venture Forth to Hunt',
            'Recommended Relics': 'Wind-Soaring Valorous 4pc + Duran 2pc',
          },
          skills: [
            {
              type: 'Basic ATK',
              name: 'Boltsunder',
              description: 'Gây sát thương Phong lên 1 kẻ địch.',
            },
            {
              type: 'Skill',
              name: 'Waraxe',
              description:
                'Gây sát thương Phong và kích hoạt ngay 1 lần Đòn Đánh Theo Sau từ Thiên Phú.',
            },
            {
              type: 'Ultimate',
              name: 'Terrasplit',
              description:
                'Tiêu hao 6 tầng Flying Aureus tung 6 đòn chém liên tiếp + 1 đòn kết liễu, bỏ qua thuộc tính Điểm Yếu và tăng hiệu suất Phá Vỡ 100%.',
            },
            {
              type: 'Talent',
              name: 'Thunderhunt',
              description:
                'Mỗi 2 lần đồng đội tấn công tích 1 tầng Flying Aureus; mỗi lượt đồng đội tấn công kích hoạt 1 Đòn Đánh Theo Sau của Feixiao.',
            },
          ],
        },
      },
      {
        name: 'Robin',
        rarity: 5,
        element: 'Physical',
        weaponType: 'Harmony',
        role: 'Team Action Buffer',
        avatarUrl:
          'https://ui-avatars.com/api/?name=RB&background=EC4899&color=FFFFFF&size=256&bold=true',
        splashArtUrl:
          'https://ui-avatars.com/api/?name=Robin&background=3B132B&color=F9A8D4&size=512&bold=true',
        lore: 'Nữ ca sĩ Halovian lừng danh khắp thiên hà đến từ Penacony, dùng giai điệu Hòa Hợp truyền sức mạnh và kéo toàn bộ đội hình hành động tức thì.',
        stats: {
          baseHp: 1280,
          baseAtk: 640,
          baseDef: 485,
          extraStats: {
            SPD: '102 (target 120+)',
            'Max Energy': '160',
            'ATK Target': '4000+ ATK',
            'Recommended LC': 'Flowing Nightglow',
            'Recommended Relics': '2pc ATK + 2pc ATK + Lushaka/Vonwacq 2pc',
          },
          skills: [
            {
              type: 'Skill',
              name: "Pinion's Aria",
              description:
                'Tăng 50% sát thương gây ra cho toàn phe ta trong 3 hiệp.',
            },
            {
              type: 'Ultimate',
              name: 'Vox Harmonique, Opus Cosmique',
              description:
                'Bước vào trạng thái Concerto: kéo toàn bộ đồng đội hành động ngay lập tức 100%, buff ATK cực lớn và gây thêm sát thương Vật lý phụ sau mỗi đòn đánh của đồng đội.',
            },
            {
              type: 'Talent',
              name: 'Tonal Resonance',
              description:
                'Tăng 20% Sát thương Bạo kích toàn đội và hồi 2 Năng lượng cho Robin mỗi khi đồng đội tấn công.',
            },
          ],
        },
      },
      {
        name: 'Aventurine',
        rarity: 5,
        element: 'Imaginary',
        weaponType: 'Preservation',
        role: 'Shield Sustain',
        avatarUrl:
          'https://ui-avatars.com/api/?name=AV&background=EAB308&color=1A1423&size=256&bold=true',
        splashArtUrl:
          'https://ui-avatars.com/api/?name=Aventurine&background=33290B&color=FDE047&size=512&bold=true',
        lore: 'Quản lý cấp cao Phòng Đầu Tư Chiến Lược của IPC, một trong Thập Tâm Thạch luôn đặt cược cả sinh mạng vào những ván bài lớn.',
        stats: {
          baseHp: 1203,
          baseAtk: 446,
          baseDef: 654,
          extraStats: {
            SPD: '106 (target 134)',
            'Max Energy': '110',
            'DEF Target': '4000+ DEF (max 48% free CR)',
            'Recommended LC': 'Inherently Unjust Destiny',
            'Recommended Relics': 'Knight of Purity Palace 4pc + Broken Keel 2pc',
          },
          skills: [
            {
              type: 'Skill',
              name: 'Cornerstone Deluxe',
              description:
                'Cung cấp Khiên Fortified Wager cộng dồn cho toàn đội dựa trên Phòng Thủ của Aventurine.',
            },
            {
              type: 'Ultimate',
              name: 'Roulette Shark',
              description:
                'Nhận ngẫu nhiên 1–7 điểm Blind Bet, gây sát thương Số Ảo và gắn trạng thái Unnerved tăng 15% Crit DMG nhận vào.',
            },
            {
              type: 'Talent',
              name: 'Shot Loaded Right',
              description:
                'Khi đồng đội có Khiên bị tấn công hoặc tung Follow-Up, tích Blind Bet; đạt 7 điểm lập tức tung 7 loạt đạn Số Ảo và làm mới Khiên cho cả đội.',
            },
          ],
        },
      },
      {
        name: 'Kafka',
        rarity: 5,
        element: 'Lightning',
        weaponType: 'Nihility',
        role: 'DoT Detonator',
        avatarUrl:
          'https://ui-avatars.com/api/?name=KF&background=9333EA&color=FFFFFF&size=256&bold=true',
        splashArtUrl:
          'https://ui-avatars.com/api/?name=Kafka&background=2E1047&color=D8B4FE&size=512&bold=true',
        lore: 'Thành viên bí ẩn, quyến rũ của Thợ Săn Stellaron — luôn tuân theo kịch bản của Elio và điều khiển lưới sát thương duy trì (DoT) đầy nghệ thuật.',
        stats: {
          baseHp: 1086,
          baseAtk: 679,
          baseDef: 485,
          extraStats: {
            SPD: '100 (target 146–160)',
            'Max Energy': '120',
            'Effect Hit Rate': '29%+',
            'Recommended LC': 'Patience Is All You Need',
            'Recommended Relics': 'Prisoner in Deep Confinement 4pc + Glamoth 2pc',
          },
          skills: [
            {
              type: 'Skill',
              name: 'Caressing Moonlight',
              description:
                'Gây sát thương Lôi lên 3 mục tiêu và lập tức kích nổ toàn bộ hiệu ứng DoT đang có trên mục tiêu chính.',
            },
            {
              type: 'Ultimate',
              name: 'Twilight Trill',
              description:
                'Gây sát thương Lôi diện rộng, gắn Shock cực mạnh và kích nổ ngay lập tức toàn bộ DoT trên tất cả kẻ địch.',
            },
            {
              type: 'Talent',
              name: 'Gentle but Cruel',
              description:
                'Mỗi hiệp 1 lần, khi đồng đội đánh thường, Kafka bắn Đòn Đánh Theo Sau gắn thêm trạng thái Shock.',
            },
          ],
        },
      },
      {
        name: 'Ruan Mei',
        rarity: 5,
        element: 'Ice',
        weaponType: 'Harmony',
        role: 'Break & DMG Support',
        avatarUrl:
          'https://ui-avatars.com/api/?name=RM&background=0EA5E9&color=FFFFFF&size=256&bold=true',
        splashArtUrl:
          'https://ui-avatars.com/api/?name=Ruan+Mei&background=0D2B3E&color=7DD3FC&size=512&bold=true',
        lore: 'Học giả điềm đạm số #81 của Câu Lạc Bộ Thiên Tài, dành trọn đam mê nghiên cứu khởi nguồn sự sống và thưởng thức bánh ngọt truyền thống.',
        stats: {
          baseHp: 1086,
          baseAtk: 659,
          baseDef: 485,
          extraStats: {
            SPD: '104',
            'Max Energy': '130',
            'Break Effect Target': '180% in battle',
            'Recommended LC': 'Past Self in Mirror / Memories of the Past',
            'Recommended Relics': 'Watchmaker 4pc + Vonwacq/Talia 2pc',
          },
          skills: [
            {
              type: 'Skill',
              name: 'String Sings Slow Swirls',
              description:
                'Tăng 32% Sát thương và 50% Hiệu suất Phá Vỡ Điểm Yếu cho toàn đội trong 3 hiệp.',
            },
            {
              type: 'Ultimate',
              name: 'Petals to Stream, Repose in Dream',
              description:
                'Mở kết giới tăng 25% Xuyên Kháng Toàn Thuộc Tính cho toàn đội và trì hoãn hồi phục Sức Bền của kẻ địch bị phá vỡ.',
            },
            {
              type: 'Talent',
              name: 'Somatotypical Helix',
              description:
                'Tăng 10% Tốc độ cho đồng đội khác và gây thêm sát thương Băng Phá Vỡ mỗi khi đồng đội phá vỡ điểm yếu kẻ địch.',
            },
          ],
        },
      },
      {
        name: 'Sunday',
        rarity: 5,
        element: 'Imaginary',
        weaponType: 'Harmony',
        role: 'Hypercarry & Summon Buffer',
        avatarUrl:
          'https://ui-avatars.com/api/?name=SD&background=6366F1&color=FFFFFF&size=256&bold=true',
        splashArtUrl:
          'https://ui-avatars.com/api/?name=Sunday&background=1D1F4B&color=A5B4FC&size=512&bold=true',
        lore: 'Cựu đại diện Gia Tộc Oak tại Penacony, nay bước lên hành trình mới tìm kiếm “thiên đường” chân chính cho nhân loại.',
        stats: {
          baseHp: 1241,
          baseAtk: 640,
          baseDef: 533,
          extraStats: {
            SPD: '96 (tune -1 SPD below Carry)',
            'Max Energy': '130',
            'Crit DMG Target': '200%+',
            'Recommended LC': 'A Grounded Ascent',
            'Recommended Relics': "Sacerdos' Relived Ordeal 4pc + Lushaka 2pc",
          },
          skills: [
            {
              type: 'Skill',
              name: 'Benison of Paper and Rites',
              description:
                'Kéo ngay 1 đồng đội VÀ vật triệu hồi của họ hành động 100%, đồng thời tăng sát thương (tăng gấp đôi nếu có vật triệu hồi).',
            },
            {
              type: 'Ultimate',
              name: 'Ode to Caress and Cicatrix',
              description:
                'Hồi 20% Năng lượng tối đa cho 1 đồng đội và biến họ thành The Beatified, chia sẻ lượng lớn Crit DMG dựa trên Crit DMG của Sunday.',
            },
            {
              type: 'Talent',
              name: 'The Sorrowing Body',
              description:
                'Khi dùng Chiến Kỹ tăng thêm 20% Tỷ lệ Bạo kích cho mục tiêu trong 3 hiệp.',
            },
          ],
        },
      },
      {
        name: 'Gallagher',
        rarity: 4,
        element: 'Fire',
        weaponType: 'Abundance',
        role: 'Break Healer',
        avatarUrl:
          'https://ui-avatars.com/api/?name=GL&background=B45309&color=FFFFFF&size=256&bold=true',
        splashArtUrl:
          'https://ui-avatars.com/api/?name=Gallagher&background=31190A&color=FCD34D&size=512&bold=true',
        lore: 'Nhân viên bảo an kiêm bartender điềm tĩnh của Gia Tộc Bloodhound tại Penacony — nhân vật 4★ cực kỳ đa dụng trong đội hình Break và Acheron.',
        stats: {
          baseHp: 1305,
          baseAtk: 529,
          baseDef: 441,
          extraStats: {
            SPD: '98 (target 160)',
            'Max Energy': '110',
            'Break Effect Target': '150% (max +75% Outgoing Healing)',
            'Recommended LC': 'Quid Pro Quo / What Is Real?',
            'Recommended Relics': '2pc SPD + 2pc Break + Forge of Kalpagni 2pc',
          },
          skills: [
            {
              type: 'Skill',
              name: 'Special Brew',
              description:
                'Hồi lượng HP cố định lớn cho 1 đồng đội và giải trừ 1 hiệu ứng xấu (khi mở Tinh Hồn / Vết Tích).',
            },
            {
              type: 'Ultimate',
              name: 'Champagne Etiquette',
              description:
                'Gây sát thương Hỏa diện rộng, gắn trạng thái Besotted lên toàn bộ địch, cường hóa Đòn Đánh Thường kế tiếp và tự kéo hành động 100%.',
            },
            {
              type: 'Talent',
              name: 'Tipsy Tussle',
              description:
                'Kẻ địch bị Besotted nhận thêm sát thương Phá Vỡ và giúp đồng đội hồi máu mỗi khi tấn công chúng.',
            },
          ],
        },
      },
      {
        name: 'March 7th (The Hunt)',
        rarity: 4,
        element: 'Imaginary',
        weaponType: 'The Hunt',
        role: 'Follow-Up Sub-DPS',
        avatarUrl:
          'https://ui-avatars.com/api/?name=M7&background=FF8FAB&color=2D2A32&size=256&bold=true',
        splashArtUrl:
          'https://ui-avatars.com/api/?name=March+7th&background=3E1C2D&color=FFC2D1&size=512&bold=true',
        lore: 'March 7th trong trang phục kiếm sĩ Tiên Chu bái sư học kiếm nghệ từ Yunli và Yanqing, sở hữu bộ kỹ năng Sub-DPS linh hoạt và miễn phí.',
        stats: {
          baseHp: 1058,
          baseAtk: 564,
          baseDef: 441,
          extraStats: {
            SPD: '102',
            'Max Energy': '110',
            'Build Options': 'Crit Sub-DPS or Super Break',
            'Recommended LC': 'Cruising in the Stellar Sea / Swordplay',
            'Recommended Relics': 'Musketeer 4pc + Rutilant Arena 2pc',
          },
          skills: [
            {
              type: 'Skill',
              name: "Master, It's Tea Time!",
              description:
                'Chỉ định 1 đồng đội làm Sư Phụ (Shifu), tăng 10% Tốc độ cho họ và cho phép March 7th tích điểm Charge theo hành động của Sư Phụ.',
            },
            {
              type: 'Ultimate',
              name: 'March 7th, the Apex Heroine',
              description:
                'Gây sát thương Số Ảo lên 1 kẻ địch và tăng số hit cho Đòn Đánh Thường cường hóa kế tiếp.',
            },
            {
              type: 'Talent',
              name: "Master, I've Got It!",
              description:
                'Khi đạt 7 tầng Charge lập tức hành động và tung Đòn Đánh Thường Cường Hóa gây sát thương cực lớn, tạo điểm Chiến Kỹ rất tốt.',
            },
          ],
        },
      },
    ],
  },
];
