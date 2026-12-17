import { Request, Response } from "express";
import * as participantService from "../services/participant.service";
import { toParticipantResponse } from "../utils/serializers";

export async function createParticipantHandler(req: Request, res: Response): Promise<void> {
  const participant = await participantService.createParticipant(
    String(req.params.token),
    req.body
  );
  res.status(201).json({ participant: toParticipantResponse(participant) });
}

export async function updateParticipantHandler(req: Request, res: Response): Promise<void> {
  const participant = await participantService.updateParticipant(
    String(req.params.token),
    String(req.params.id),
    req.body
  );
  res.json({ participant: toParticipantResponse(participant) });
}