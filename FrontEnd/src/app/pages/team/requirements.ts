import type { TalentsDemand } from '../service/talentsdemand.service';
import type { RequirementsForItems } from '../service/ItemsRequirement.service';

export const requirementKinds = {
    talent: {
        title: '人才需求', name: '招募职位', search: '请输入职位', count: '需要人数', price: '薪资',
        description: '职位描述', unit: '元/部',
        endpoint: 'talentsdemand_Team', list: '', detail: 'getTalentsdemand'
    },
    item: {
        title: '物品需求', name: '物品名', search: '请输入物品名', count: '需要物品数量', price: '定价',
        description: '需求描述', unit: '元/月',
        endpoint: 'requirementsforitems', list: '/list', detail: 'getRequirementsforitems'
    }
};
export type RequirementKind = keyof typeof requirementKinds;

// Both APIs send display labels in lists, but numeric codes in the detail response.
type Talent = TalentsDemand & { position: string; conditionValue?: number | string };
type Item = RequirementsForItems & { status?: number | string };
export type RequirementRow = (Talent | Item) & { id: number; MeansOfPaymentsValue?: number | string };

export function readRequirement(row: RequirementRow) {
    const talent = 'position' in row;
    const status = talent ? row.conditionValue : row.status;
    return {
        id: row.id,
        name: talent ? row.position : row.ItemName,
        count: talent ? row.SurplusNumber : row.ItemNumber,
        price: talent ? row.salary : row.price,
        description: row.RequirementDescription,
        contact: row.contact,
        statusLabel: talent ? row.condition : row.Status,
        paymentLabel: row.MeansOfPayments,
        status: status == null ? undefined : Number(status),
        payment: row.MeansOfPaymentsValue == null ? undefined : Number(row.MeansOfPaymentsValue)
    };
}

export type RequirementDraft = Partial<ReturnType<typeof readRequirement>>;

export function requirementBody(kind: RequirementKind, draft: RequirementDraft, teamId: string) {
    const { name, count, price, description, contact, status, payment } = draft;
    const common = { RequirementDescription: description, contact, MeansOfPayments: payment };
    return kind === 'talent'
        ? { ...common, teamId, position: name, SurplusNumber: count, salary: price, condition: status }
        : { ...common, ItemName: name, ItemNumber: count, price, Status: status };
}

export function canManageRequirements(permission: string) {
    return ['导演', '出品人', '制片人', '制片主任', '电影制片人', '人事管理员', '剧组管理员'].includes(permission);
}
