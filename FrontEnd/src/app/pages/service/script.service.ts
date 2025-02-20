/**
 @ScriptId bigint    是Script的Id
 @ScriptNodeId string    ScriptNode的Id，一般是hash值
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
export interface ScriptNodes {
    ScriptId?: bigint;       // Script的Id
    ScriptNodeId?: string;      // ScriptNode的Id
    ShotNumber?: bigint;            // 镜号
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
 * @ScriptId bigint    是Script的Id
 * @ScriptName string    Script的名字
 * @ScriptDescription string    Script的描述
 * @coverUrl string    封面地址
 * @isInTrashBin bool    是否在回收站
 * @isFinished bool    是否完成
 * @isPublic bool    是否公开
 */
export interface Script {
    ScriptId?: bigint;       // Script的Id
    ScriptName?: string;     // Script的名字
    ScriptDescription?: string;  // Script的描述
    coverUrl?: string;           // 封面地址
    isInTrashBin?: boolean;      // 是否在回收站
    isFinished?: boolean;        // 是否完成
    isPublic?: boolean;          // 是否公开
    ScriptContent: string;       // Script的内容
}

/**
 @ScriptId bigint    是Script的Id
 @ScriptNodeId string    ScriptNode的Id，一般是hash值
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
export interface ThePrecursorOfNewScript {
    ShotNumber?: string | undefined;            // 镜号
    precursor?: string | undefined;             // 前驱
}

