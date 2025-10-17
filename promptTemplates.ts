// promptTemplates.ts
export interface PromptTemplate {
    title: string;
    template: string;
}

export const PROMPT_TEMPLATES: PromptTemplate[] = [
    {
        title: "Thám tử Cyberpunk",
        template: "Tại thành phố [Tên thành phố] năm 2099, một thám tử tư tên [Tên thám tử] phải điều tra một vụ án mạng bí ẩn liên quan đến một tập đoàn công nghệ khổng lồ. Nạn nhân là một nhà khoa học hàng đầu, và manh mối duy nhất là một đoạn mã lạ được cấy vào ký ức của nạn nhân. [Tên thám tử] phải dấn thân vào thế giới ngầm của công nghệ, đối mặt với những hacker nguy hiểm và những bí mật có thể thay đổi cả xã hội."
    },
    {
        title: "Phiêu lưu Fantasy",
        template: "Tại vùng đất [Tên vùng đất] huyền bí, một lời nguyền cổ xưa đã thức tỉnh. [Tên nhân vật chính], một [nghề nghiệp của nhân vật], là người duy nhất mang trong mình dấu ấn có thể phá giải lời nguyền. Cùng với những người bạn đồng hành là [tên người bạn đồng hành 1] và [tên người bạn đồng hành 2], họ phải bắt đầu cuộc hành trình đến [địa điểm nguy hiểm] để tìm kiếm [tên bảo vật] trước khi bóng tối nuốt chửng cả vương quốc."
    },
    {
        title: "Lãng mạn hiện đại",
        template: "Giữa lòng [Tên thành phố] nhộn nhịp, [Tên nhân vật 1], một [nghề nghiệp của nhân vật 1], tình cờ gặp [Tên nhân vật 2], một [nghề nghiệp của nhân vật 2], trong một tình huống dở khóc dở cười tại [địa điểm gặp gỡ]. Ban đầu họ hoàn toàn trái ngược nhau, nhưng qua những lần gặp gỡ định mệnh, họ dần nhận ra những điểm chung và tình cảm bắt đầu nảy nở. Tuy nhiên, một bí mật từ quá khứ của [Tên nhân vật 2] đột nhiên xuất hiện, đe dọa mối quan hệ của họ."
    },
    {
        title: "Kinh dị sinh tồn",
        template: "Một nhóm bạn quyết định đi cắm trại cuối tuần tại khu rừng [Tên khu rừng], nơi bị đồn là có ma ám. Đêm xuống, họ nhận ra mình không đơn độc. Một sinh vật/thế lực bí ẩn bắt đầu săn lùng họ từng người một. Bị cô lập và không có cách nào liên lạc với thế giới bên ngoài, [Tên nhân vật chính] phải tìm cách dẫn dắt những người còn lại sống sót qua đêm kinh hoàng và tìm ra bí mật đen tối ẩn giấu trong khu rừng này."
    },
    {
        title: "Xuyên không về quá khứ",
        template: "[Tên nhân vật chính], một [nghề nghiệp] ở thế kỷ 21, bất ngờ xuyên không về triều đại [Tên triều đại] sau một tai nạn. Với kiến thức hiện đại của mình, họ phải tìm cách thích nghi với cuộc sống cổ đại, vô tình bị cuốn vào những cuộc tranh đấu chốn cung đình/giang hồ. Họ phải lựa chọn giữa việc thay đổi lịch sử để cứu lấy [một người hoặc một thứ gì đó] hay tìm cách quay trở về thế giới của mình."
    },
    {
        title: "Steampunk Viễn Tây",
        template: "Trong một phiên bản khác của miền Viễn Tây thế kỷ 19, nơi máy hơi nước và cơ khí là đỉnh cao công nghệ, [Tên nhân vật chính], một [nghề nghiệp], phát hiện ra một bản đồ dẫn đến mỏ [Tên khoáng sản] huyền thoại. Họ phải đối mặt với một băng đảng khét tiếng được trang bị vũ khí hơi nước tối tân, do [Tên phản diện] cầm đầu, kẻ cũng đang săn lùng kho báu này để chế tạo một cỗ máy chiến tranh khổng lồ."
    },
    {
        title: "Hậu tận thế",
        template: "Nhiều thập kỷ sau một thảm họa [Tên thảm họa] biến thế giới thành tro bụi, [Tên nhân vật chính] sống sót trong một khu định cư nhỏ. Khi nguồn nước của họ bị nhiễm độc, họ buộc phải dấn thân vào vùng đất hoang tàn để tìm kiếm một huyền thoại về 'Nguồn Nước Tinh Khiết'. Trên đường đi, họ phải đối mặt với những băng đảng man rợ, những sinh vật đột biến và sự lựa chọn khắc nghiệt về lòng nhân đạo."
    },
    {
        title: "Tâm lý - Xã hội",
        template: "Tại một công ty công nghệ danh tiếng, [Tên nhân vật] là một nhân viên gương mẫu. Nhưng khi một đồng nghiệp thân thiết đột ngột biến mất sau khi tố cáo một dự án mờ ám, [Tên nhân vật] bắt đầu điều tra. Càng dấn sâu, họ càng nhận ra một mạng lưới thao túng tâm lý và kiểm soát thông tin tinh vi, khiến họ nghi ngờ chính thực tại và sự tỉnh táo của mình."
    }
];