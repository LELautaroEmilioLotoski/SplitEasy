import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  Relation,
  UpdateDateColumn,
} from "typeorm";
import { Participant } from "./Participant";
import { Expense } from "./Expense";
import { Settlement } from "./Settlement";

@Entity({ name: "groups" })
export class Group {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "varchar", length: 100 })
  name!: string;

  @Column({ type: "text", nullable: true })
  description!: string | null;

  @Index({ unique: true })
  @Column({ name: "share_token", type: "varchar", length: 64 })
  shareToken!: string;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt!: Date;

  @OneToMany(() => Participant, (participant) => participant.group)
  participants!: Relation<Participant[]>;

  @OneToMany(() => Expense, (expense) => expense.group)
  expenses!: Relation<Expense[]>;

  @OneToMany(() => Settlement, (settlement) => settlement.group)
  settlements!: Relation<Settlement[]>;
}
