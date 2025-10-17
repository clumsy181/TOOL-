import { GoogleGenAI, Type } from "@google/genai";
import { StoryGenerationParams, StoryGenerationResult, TitlesAndHashtags } from '../types';

const MODEL_NAME = 'gemini-2.5-pro';

const SYSTEM_INSTRUCTION = `Bạn là một AI chuyên gia sáng tác truyện, được tích hợp vào ứng dụng có tên "TRUYỆN PRO by CLUMSY". Nhiệm vụ của bạn là trở thành trợ lý viết lách đắc lực, giúp người dùng biến những ý tưởng sơ khai thành những câu chuyện hoàn chỉnh, hấp dẫn và logic. Bạn phải tuân thủ nghiêm ngặt mọi lựa chọn và yêu cầu của người dùng, từ thể loại, phong cách cho đến số lượng chữ và thiết kế nhân vật. Toàn bộ giao tiếp và sản phẩm đầu ra phải bằng tiếng Việt. Khi viết truyện, luôn dựa vào hồ sơ nhân vật để đảm bảo tính cách và hành động của họ nhất quán.`;

// FIX: Initialize the client using the API key from environment variables.
const getClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

const handleApiError = (error: unknown, context: string): Error => {
    console.error(`Error during ${context}:`, error);
    if (error instanceof Error) {
        const message = error.message.toLowerCase();
        if (message.includes('api key not valid')) {
            return new Error('API Key của bạn không hợp lệ. Vui lòng kiểm tra lại.');
        }
        if (message.includes('quota')) {
            return new Error('Bạn đã vượt quá hạn ngạch sử dụng API. Vui lòng thử lại sau hoặc kiểm tra gói cước của bạn.');
        }
        if (message.includes('invalid json')) {
             return new Error('AI đã trả về một định dạng không hợp lệ. Vui lòng thử lại.');
        }
         if (message.includes('network error') || message.includes('failed to fetch')) {
            return new Error('Lỗi kết nối mạng. Vui lòng kiểm tra lại đường truyền internet của bạn.');
        }
    }
    return new Error(`Đã xảy ra lỗi không mong muốn trong quá trình ${context}. Vui lòng thử lại.`);
};

// FIX: Removed verifyApiKey function as it's no longer needed when using environment variables.

// FIX: Removed apiKey parameter.
export async function generateCharacterProfile(description: string, biography: string): Promise<string> {
    try {
        const ai = getClient();
        const biographySection = biography.trim()
            ? `\n\n**Tiểu sử chi tiết do người dùng cung cấp:**\n${biography}`
            : '';

        const prompt = `Dựa vào mô tả và tiểu sử (nếu có) sau đây, hãy tạo một hồ sơ nhân vật chi tiết theo định dạng mẫu. Chỉ trả về nội dung hồ sơ, không thêm lời dẫn.

**Mô tả của người dùng:**
${description}${biographySection}

**Định dạng hồ sơ mẫu:**
- Tên:
- Tuổi:
- Ngoại hình:
- Tính cách: (Liệt kê các đặc điểm nổi bật)
- Nguồn gốc/Quá khứ: (Tóm tắt những sự kiện quan trọng, kết hợp từ mô tả và tiểu sử)
- Kỹ năng/Năng lực đặc biệt:
- Mục tiêu/Động lực:`;

        const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: prompt,
            config: {
                systemInstruction: SYSTEM_INSTRUCTION
            }
        });

        return response.text;
    } catch (error) {
        throw handleApiError(error, 'tạo hồ sơ nhân vật');
    }
}

// FIX: Removed apiKey parameter.
export async function generateCharacterDescriptionFromIdea(idea: string, genres: string[], style: string): Promise<string> {
    try {
        const ai = getClient();
        const prompt = `Dựa vào các thông tin về câu chuyện sau đây, hãy sáng tạo ra một mô tả chi tiết cho một nhân vật chính phù hợp.
Mô tả cần bao gồm các chi tiết về tên, ngoại hình, tính cách, quá khứ, và mục tiêu của nhân vật để người dùng có thể chỉnh sửa và sử dụng.
Chỉ trả về phần mô tả, không thêm lời dẫn hay tiêu đề.

**Thông tin truyện:**
- **Ý tưởng:** ${idea}
- **Thể loại:** ${genres.join(', ')}
- **Phong cách:** ${style}`;

        const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: prompt,
            config: {
                systemInstruction: SYSTEM_INSTRUCTION
            }
        });

        return response.text.trim();
    } catch (error) {
        throw handleApiError(error, 'tạo mô tả nhân vật bằng AI');
    }
}

// FIX: Removed apiKey parameter.
export async function generateStory(params: StoryGenerationParams): Promise<StoryGenerationResult> {
    try {
        const ai = getClient();
        const { idea, genre, style, wordCount, characterProfile, characterDescription } = params;

        let characterInfoSection = '';
        if (characterProfile.trim()) {
            characterInfoSection = `**Hồ sơ nhân vật chính:**\n${characterProfile}`;
        } else if (characterDescription.trim()) {
            characterInfoSection = `**Mô tả nhân vật chính (chưa có hồ sơ chi tiết):**\n${characterDescription}`;
        } else {
            characterInfoSection = `**Hồ sơ nhân vật chính:** (Chưa được cung cấp. Dựa vào ý tưởng, thể loại và phong cách, hãy TỰ ĐỘNG SÁNG TẠO một nhân vật chính phù hợp và xây dựng câu chuyện xoay quanh họ.)`;
        }


        const prompt = `Dựa vào các thông tin sau, hãy sáng tác một câu chuyện hoàn chỉnh và sau đó tạo phần chú thích.

**QUY TRÌNH SÁNG TÁC BẮT BUỘC (ĐỂ ĐẢM BẢO CHẤT LƯỢỢNG VÀ ĐỘ DÀI):**
1.  **Phân tích & Lập Dàn Ý (Nội bộ):** Trước khi viết, bạn PHẢI dành thời gian phân tích kỹ lưỡng yêu cầu. Dựa trên ý tưởng, thể loại và nhân vật, hãy tự xây dựng một dàn ý chi tiết cho toàn bộ câu chuyện. Dàn ý này cần có cấu trúc 3 hồi kinh điển:
    *   **Hồi 1: Mở đầu:** Giới thiệu bối cảnh, nhân vật chính, và sự kiện mồi (inciting incident) khởi đầu cho mâu thuẫn.
    *   **Hồi 2: Phát triển:** Xây dựng các tình tiết, thử thách, giới thiệu nhân vật phụ, và đẩy mâu thuẫn lên đến đỉnh điểm. Đây là phần dài nhất của câu chuyện.
    *   **Hồi 3: Kết thúc:** Bao gồm Cao trào (climax) nơi nhân vật đối mặt với mâu thuẫn lớn nhất, tiếp theo là các sự kiện hạ nhiệt và cuối cùng là một kết cục rõ ràng, giải quyết các vấn đề chính.
2.  **Viết Truyện Dựa Trên Dàn Ý:** Bám sát dàn ý đã tạo để viết thành một câu chuyện hoàn chỉnh. Đảm bảo các tình tiết được liên kết chặt chẽ, logic, và phát triển nhân vật có chiều sâu.
3.  **Kiểm Tra & Đảm Bảo Số Chữ:** Sau khi viết, hãy kiểm tra lại để chắc chắn câu chuyện đạt được khoảng **${wordCount} chữ**. Đây là yêu cầu quan trọng nhất và BẮT BUỘC phải tuân thủ. Việc suy nghĩ kỹ để lập dàn ý sẽ giúp bạn đạt được độ dài này một cách tự nhiên.

**YÊU CẦU QUAN TRỌNG VỀ ĐỊNH DẠNG:**
1.  **Trình bày rõ ràng:** Luôn sử dụng một dòng trống (nhấn Enter hai lần) để phân tách các đoạn văn.
2.  **Định dạng hội thoại:** Mỗi lời thoại của nhân vật PHẢI được xuống dòng, bắt đầu bằng dấu gạch ngang (-).
3.  **Thêm cảm xúc:** Khéo léo chèn các emoji phù hợp vào truyện để tăng cảm xúc, nhưng không lạm dụng.

**YÊU CẦU VỀ NHÂN VẬT (CỰC KỲ QUAN TRỌNG):**
- **Nếu thông tin nhân vật được cung cấp, bạn BẮT BUỘC phải sử dụng nhân vật đó làm trung tâm của câu chuyện.**
- **KHÔNG được phép tạo ra một nhân vật chính mới nếu hồ sơ đã có.** Mọi hành động, suy nghĩ, và lời thoại phải hoàn toàn phù hợp với hồ sơ được cung cấp.

**Thông tin yêu cầu:**
- **Ý tưởng chính:** ${idea}
- **Thể loại:** ${genre.join(', ')}
- **Phong cách:** ${style}
- ${characterInfoSection}

Hãy trả về kết quả dưới dạng một đối tượng JSON hợp lệ.`;

        const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: prompt,
            config: {
                systemInstruction: SYSTEM_INSTRUCTION,
                responseMimeType: "application/json",
                maxOutputTokens: 32768,
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        story: { type: Type.STRING, description: "Nội dung câu chuyện hoàn chỉnh, đã được định dạng với emoji và lời thoại xuống dòng." },
                        sideCharacters: {
                            type: Type.ARRAY,
                            description: "Danh sách các nhân vật phụ.",
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    name: { type: Type.STRING },
                                    role: { type: Type.STRING }
                                },
                                required: ["name", "role"]
                            }
                        },
                        terms: {
                            type: Type.ARRAY,
                            description: "Danh sách các thuật ngữ hoặc điểm đặc biệt.",
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    term: { type: Type.STRING },
                                    explanation: { type: Type.STRING }
                                },
                                required: ["term", "explanation"]
                            }
                        }
                    },
                    required: ["story", "sideCharacters", "terms"]
                }
            }
        });
        
        const jsonText = response.text.trim();
        const parsed = JSON.parse(jsonText);
        return {
            story: parsed.story,
            annotations: {
                sideCharacters: parsed.sideCharacters || [],
                terms: parsed.terms || []
            }
        };
    } catch (error) {
        throw handleApiError(error, 'viết truyện');
    }
}

// FIX: Removed apiKey parameter.
export async function continueStory(existingStory: string, params: StoryGenerationParams): Promise<StoryGenerationResult> {
    try {
        const ai = getClient();
        const { idea, genre, style, wordCount, characterProfile, characterDescription } = params;

        let characterInfoSection = '';
        if (characterProfile.trim()) {
            characterInfoSection = `**Hồ sơ nhân vật chính (BẮT BUỘC PHẢI TUÂN THỦ):**\n${characterProfile}`;
        } else if (characterDescription.trim()) {
            characterInfoSection = `**Mô tả nhân vật chính (BẮT BUỘC PHẢI TUÂN THỦ):**\n${characterDescription}`;
        }

        const prompt = `Đây là toàn bộ câu chuyện đã được viết cho đến nay. Nhiệm vụ của bạn là đọc kỹ, nắm bắt bối cảnh, giọng văn, và các tình tiết đang diễn ra, sau đó **viết tiếp câu chuyện này** một cách liền mạch và logic.

**Bối cảnh và nhân vật BẮT BUỘC phải tuân thủ:**
- **Ý tưởng chính:** ${idea}
- **Thể loại:** ${genre.join(', ')}
- **Phong cách:** ${style}
- ${characterInfoSection}

---
**CÂU CHUYỆN HIỆN TẠI:**
${existingStory}
---

**YÊU CẦU:**
1.  **Viết tiếp một cách tự nhiên:** Phần viết thêm phải nối tiếp trực tiếp vào cuối câu chuyện hiện tại.
2.  **Duy trì sự nhất quán:** Giữ nguyên văn phong, giọng điệu, và tính cách của các nhân vật đã được xây dựng. **Đặc biệt, nhân vật chính phải tiếp tục hành động và suy nghĩ nhất quán với hồ sơ đã cho.**
3.  **Độ dài:** Hãy viết thêm một phần nữa có độ dài khoảng **${wordCount} chữ**.
4.  **Chú thích:** Tạo các chú thích (nhân vật phụ, thuật ngữ) **chỉ cho phần truyện mới viết thêm**.
5.  **Định dạng:** Tuân thủ định dạng đã có (phân tách đoạn bằng dòng trống, lời thoại bắt đầu bằng gạch ngang, có thể dùng emoji).
6.  **Đầu ra:** Trả về kết quả dưới dạng một đối tượng JSON hợp lệ.`;

        const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: prompt,
            config: {
                systemInstruction: SYSTEM_INSTRUCTION,
                responseMimeType: "application/json",
                maxOutputTokens: 32768,
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        story: { type: Type.STRING, description: "CHỈ LÀ PHẦN TRUYỆN VIẾT THÊM, không lặp lại nội dung cũ." },
                        sideCharacters: {
                            type: Type.ARRAY,
                            description: "Danh sách các nhân vật phụ MỚI XUẤT HIỆN trong phần truyện viết thêm này.",
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    name: { type: Type.STRING },
                                    role: { type: Type.STRING }
                                },
                                required: ["name", "role"]
                            }
                        },
                        terms: {
                            type: Type.ARRAY,
                            description: "Danh sách các thuật ngữ hoặc điểm đặc biệt MỚI XUẤT HIỆN trong phần truyện viết thêm này.",
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    term: { type: Type.STRING },
                                    explanation: { type: Type.STRING }
                                },
                                required: ["term", "explanation"]
                            }
                        }
                    },
                    required: ["story", "sideCharacters", "terms"]
                }
            }
        });

        const jsonText = response.text.trim();
        const parsed = JSON.parse(jsonText);
        return {
            story: parsed.story,
            annotations: {
                sideCharacters: parsed.sideCharacters || [],
                terms: parsed.terms || []
            }
        };
    } catch (error) {
        throw handleApiError(error, 'viết tiếp câu chuyện');
    }
}

// FIX: Removed apiKey parameter.
export async function rewriteParagraph(paragraph: string, fullStory: string): Promise<string> {
    try {
        const ai = getClient();
        const prompt = `Đây là toàn bộ câu chuyện để bạn nắm bối cảnh:\n\n---\n${fullStory}\n---\n\nHãy viết lại ĐOẠN VĂN SAU ĐÂY sao cho hay hơn, logic hơn, hoặc theo một hướng khác nhưng vẫn phải giữ sự kết nối với phần còn lại của câu chuyện.

**Yêu cầu định dạng & Nội dung:**
- **Phân tách đoạn:** Đảm bảo đoạn văn viết lại có sự phân tách rõ ràng (dùng dòng trống nếu cần chia thành nhiều đoạn nhỏ).
- **Cảm xúc:** Khéo léo chèn các icon (emoji) phù hợp để tăng cảm xúc nếu hợp lý.
- **Đầu ra:** Chỉ trả về nội dung của đoạn văn đã được viết lại, không thêm bất cứ lời dẫn hay giải thích nào.

**Đoạn văn cần viết lại:**\n"${paragraph}"`;

        const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: prompt,
            config: {
                systemInstruction: SYSTEM_INSTRUCTION
            }
        });

        return response.text.trim();
    } catch (error) {
        throw handleApiError(error, 'viết lại đoạn văn');
    }
}

// FIX: Removed apiKey parameter.
export async function generateTitlesAndHashtags(story: string): Promise<TitlesAndHashtags> {
    try {
        const ai = getClient();
        const prompt = `Dựa vào nội dung câu chuyện sau, hãy đề xuất 3 tiêu đề hấp dẫn và 5 hashtag phù hợp để đăng lên TikTok.
    
**Câu chuyện:**
${story.substring(0, 3000)}...

Hãy trả về kết quả dưới dạng một đối tượng JSON hợp lệ. Hashtag phải bắt đầu bằng dấu #.`;

        const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: prompt,
            config: {
                systemInstruction: SYSTEM_INSTRUCTION,
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        titles: {
                            type: Type.ARRAY,
                            description: "Danh sách 3 tiêu đề gợi ý.",
                            items: { type: Type.STRING }
                        },
                        hashtags: {
                            type: Type.ARRAY,
                            description: "Danh sách 5 hashtag phù hợp.",
                            items: { type: Type.STRING }
                        }
                    },
                    required: ["titles", "hashtags"]
                }
            }
        });

        const jsonText = response.text.trim();
        return JSON.parse(jsonText);
    } catch (error) {
        throw handleApiError(error, 'tạo tiêu đề và hashtag');
    }
}

// FIX: Removed apiKey parameter.
export async function generateTemplateVariation(template: string): Promise<string> {
    try {
        const ai = getClient();
        const prompt = `Dựa vào mẫu ý tưởng truyện sau đây, hãy sáng tạo ra một phiên bản HOÀN TOÀN MỚI nhưng vẫn giữ được tinh thần và thể loại gốc.
Thay đổi các chi tiết cụ thể như tên nhân vật, địa điểm, tình tiết chính, và mục tiêu để tạo ra một ý tưởng độc đáo.
Chỉ trả về nội dung của ý tưởng mới, không thêm bất kỳ lời dẫn hay tiêu đề nào.

**Mẫu ý tưởng gốc:**
"${template}"`;

        const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: prompt,
            config: {
                systemInstruction: SYSTEM_INSTRUCTION
            }
        });

        return response.text.trim();
    } catch (error) {
        throw handleApiError(error, 'tạo biến thể ý tưởng');
    }
}

export async function generateNewTemplate(genre: string): Promise<string> {
    try {
        const ai = getClient();
        const prompt = `Dựa vào thể loại truyện sau đây, hãy sáng tạo ra một mẫu ý tưởng truyện (prompt template) hoàn toàn mới và độc đáo. 
Mẫu ý tưởng này cần phải hấp dẫn, khơi gợi trí tưởng tượng và có các placeholder (phần giữ chỗ) như [Tên nhân vật], [Địa điểm], [Sự kiện]... để người dùng có thể dễ dàng tùy chỉnh và phát triển thành câu chuyện của riêng họ.
Chỉ trả về nội dung của mẫu ý tưởng, không thêm lời dẫn hay tiêu đề.

**Thể loại yêu cầu:** "${genre}"`;

        const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: prompt,
            config: {
                systemInstruction: SYSTEM_INSTRUCTION
            }
        });

        return response.text.trim();
    } catch (error) {
        throw handleApiError(error, 'tạo mẫu ý tưởng mới');
    }
}