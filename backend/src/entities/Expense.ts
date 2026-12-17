import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Relation,
  UpdateDateColumn,
} from "typeorm";
import { Group } from "./Group";
import { Participant } from "./Participant";
import { ExpenseShare } from "./ExpenseShare";

@Entity({ name: "expenses" })
@Check("CHK_expenses_amount_positive", "amount > 0")
@Index("IDX_expenses_group_date", ["groupId", "expenseDate"])
@Index("IDX_expenses_payer", ["payerId"])
export class Expense {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "group_id", type: "uuid" })
  groupId!: string;

  @Column({ name: "payer_id", type: "uuid" })
  payerId!: string;

  @Column({ type: "varchar", length: 200 })
  description!: string;

  @Column({ type: "integer" })
  amount!: number;

  @Column({ type: "varchar", length: 50, default: "general" })
  category!: string;

  @Column({ name: "expense_date", type: "date" })
  expenseDate!: string;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt!: Date;

  @ManyToOne(() => Group, (group) => group.expenses, {
    nullable: false,
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "group_id" })
  group!: Relation<Group>;

  @ManyToOne(() => Participant, { nullable: false, onDelete: "RESTRICT" })
  @JoinColumn({ name: "payer_id" })
  payer!: Relation<Participant>;

  @OneToMany(() => ExpenseShare, (share) => share.expense)
  shares!: Relation<ExpenseShare[]>;
}