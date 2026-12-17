import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Relation,
  Unique,
} from "typeorm";
import { Expense } from "./Expense";
import { Participant } from "./Participant";

@Entity({ name: "expense_shares" })
@Unique("UQ_expense_shares_expense_participant", ["expenseId", "participantId"])
@Index("IDX_expense_shares_participant", ["participantId"])
@Check("CHK_expense_shares_amount_non_negative", "share_amount >= 0")
@Check(
  "CHK_expense_shares_percentage_range",
  "percentage IS NULL OR (percentage >= 0 AND percentage <= 100)"
)
export class ExpenseShare {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "expense_id", type: "uuid" })
  expenseId!: string;

  @Column({ name: "participant_id", type: "uuid" })
  participantId!: string;

  @Column({
    type: "numeric",
    precision: 5,
    scale: 2,
    nullable: true,
    transformer: {
      to: (value: number | null) => value,
      from: (value: string | null) => (value === null ? null : Number(value)),
    },
  })
  percentage!: number | null;

  @Column({ name: "share_amount", type: "integer" })
  shareAmount!: number;

  @ManyToOne(() => Expense, (expense) => expense.shares, {
    nullable: false,
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "expense_id" })
  expense!: Relation<Expense>;

  @ManyToOne(() => Participant, { nullable: false, onDelete: "RESTRICT" })
  @JoinColumn({ name: "participant_id" })
  participant!: Relation<Participant>;
}