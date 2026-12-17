import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Relation,
} from "typeorm";
import { Group } from "./Group";
import { Participant } from "./Participant";

@Entity({ name: "settlements" })
@Index("IDX_settlements_group", ["groupId"])
@Check("CHK_settlements_amount_positive", "amount > 0")
@Check(
  "CHK_settlements_different_participants",
  "from_participant_id <> to_participant_id"
)
@Check(
  "CHK_settlements_paid_consistency",
  "(is_paid = false AND paid_at IS NULL) OR (is_paid = true AND paid_at IS NOT NULL)"
)
export class Settlement {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "group_id", type: "uuid" })
  groupId!: string;

  @Column({ name: "from_participant_id", type: "uuid" })
  fromParticipantId!: string;

  @Column({ name: "to_participant_id", type: "uuid" })
  toParticipantId!: string;

  @Column({ type: "integer" })
  amount!: number;

  @Column({ name: "is_paid", type: "boolean", default: false })
  isPaid!: boolean;

  @Column({ name: "paid_at", type: "timestamptz", nullable: true })
  paidAt!: Date | null;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt!: Date;

  @ManyToOne(() => Group, (group) => group.settlements, {
    nullable: false,
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "group_id" })
  group!: Relation<Group>;

  @ManyToOne(() => Participant, { nullable: false, onDelete: "RESTRICT" })
  @JoinColumn({ name: "from_participant_id" })
  fromParticipant!: Relation<Participant>;

  @ManyToOne(() => Participant, { nullable: false, onDelete: "RESTRICT" })
  @JoinColumn({ name: "to_participant_id" })
  toParticipant!: Relation<Participant>;
}