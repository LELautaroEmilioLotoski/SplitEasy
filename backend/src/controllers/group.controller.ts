import { Request, Response } from "express";
import * as groupService from "../services/group.service";

import { toParticipantResponse } from "../utils/serializers";

export async function createGroupHandler(
  req: Request,
  res: Response,
): Promise<void> {
  const { group, participants } = await groupService.createGroup(req.body);

  res.status(201).json({
    group: {
      name: group.name,
      description: group.description,
      shareToken: group.shareToken,
      createdAt: group.createdAt,
    },
    participants: participants.map(toParticipantResponse),
    shareUrl: `${process.env.FRONTEND_URL}/groups/${group.shareToken}`,
  });
}

export async function getGroupHandler(
  req: Request,
  res: Response,
): Promise<void> {
  const detail = await groupService.getGroupDetail(String(req.params.token));
  res.json(detail);
}
