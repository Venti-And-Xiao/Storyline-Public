/**
 @StoryboardId bigint    是Storyboard的Id
 @StoryboardNodeId string    StoryboardNode的Id，一般是hash值
 @ShotNumber bigint    镜号
 @CameraMotion string    镜头移动
 @Shots string    镜头景别
 @LengthOfTime string    时长
 @Music string    音乐音响
 @DescriptionOfTheShots string    画面内容描述
 @HumanAudio string    人声
 @VideoUrl string    视频地址
 @precursor string    前驱
 */
export interface storyboardNodes {
    StoryboardId?: bigint;       // Storyboard的Id
    StoryboardNodeId?: string;      // StoryboardNode的Id
    ShotNumber?: string;            // 镜号
    CameraMotion?: string;          // 镜头移动
    Shots?: string;             // 镜头景别
    LengthOfTime?: string;          // 时长
    Music?: string;            // 音乐音响
    DescriptionOfTheShots?: string; // 画面内容描述
    HumanAudio?: string;            // 人声
    VideoUrl?: string;              // 视频地址
    precursor?: string;             // 前驱
    successor?: string;             // 后继
}

/**
 * @StoryboardId bigint    是Storyboard的Id
 * @StoryboardName string    Storyboard的名字
 * @StoryboardDescription string    Storyboard的描述
 * @coverUrl string    封面地址
 * @isInTrashBin bool    是否在回收站
 * @isFinished bool    是否完成
 * @isPublic bool    是否公开
 * @type string    类型
 */
export interface Storyboard {
    StoryboardId?: bigint;       // Storyboard的Id
    StoryboardName?: string;     // Storyboard的名字
    StoryboardDescription?: string;  // Storyboard的描述
    coverUrl?: string;           // 封面地址
    isInTrashBin?: boolean;      // 是否在回收站
    isFinished?: boolean;        // 是否完成
    isPublic?: boolean;          // 是否公开
    type?: string;               // 类型
}

/**
 @StoryboardId bigint    是Storyboard的Id
 @StoryboardNodeId string    StoryboardNode的Id，一般是hash值
 @ShotNumber bigint    镜号
 @CameraMotion string    镜头移动
 @Shots string    镜头景别
 @LengthOfTime string    时长
 @Music string    音乐音响
 @DescriptionOfTheShots string    画面内容描述
 @HumanAudio string    人声
 @VideoUrl string    视频地址
 @precursor string    前驱
 */
export interface ThePrecursorOfNewStoryboardNode {
    ShotNumber?: string | undefined;            // 镜号
    precursor?: string | undefined;             // 前驱
    DescriptionOfTheShots?: string | undefined; // 画面内容描述
}

