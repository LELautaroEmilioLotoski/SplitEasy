import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1797377455486 implements MigrationInterface {
    name = 'InitialSchema1797377455486'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "participants" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(60) NOT NULL, "group_id" uuid NOT NULL, "is_active" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_participants_group_name" UNIQUE ("group_id", "name"), CONSTRAINT "PK_1cda06c31eec1c95b3365a0283f" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "expense_shares" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "expense_id" uuid NOT NULL, "participant_id" uuid NOT NULL, "percentage" numeric(5,2), "share_amount" integer NOT NULL, CONSTRAINT "UQ_expense_shares_expense_participant" UNIQUE ("expense_id", "participant_id"), CONSTRAINT "CHK_expense_shares_percentage_range" CHECK (percentage IS NULL OR (percentage >= 0 AND percentage <= 100)), CONSTRAINT "CHK_expense_shares_amount_non_negative" CHECK (share_amount >= 0), CONSTRAINT "PK_6797467a312af7a82082f86dc91" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_expense_shares_participant" ON "expense_shares"  ("participant_id") `);
        await queryRunner.query(`CREATE TABLE "expenses" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "group_id" uuid NOT NULL, "payer_id" uuid NOT NULL, "description" character varying(200) NOT NULL, "amount" integer NOT NULL, "category" character varying(50) NOT NULL DEFAULT 'general', "expense_date" date NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "CHK_expenses_amount_positive" CHECK (amount > 0), CONSTRAINT "PK_94c3ceb17e3140abc9282c20610" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_expenses_payer" ON "expenses"  ("payer_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_expenses_group_date" ON "expenses"  ("group_id", "expense_date") `);
        await queryRunner.query(`CREATE TABLE "settlements" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "group_id" uuid NOT NULL, "from_participant_id" uuid NOT NULL, "to_participant_id" uuid NOT NULL, "amount" integer NOT NULL, "is_paid" boolean NOT NULL DEFAULT false, "paid_at" TIMESTAMP WITH TIME ZONE, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "CHK_settlements_paid_consistency" CHECK ((is_paid = false AND paid_at IS NULL) OR (is_paid = true AND paid_at IS NOT NULL)), CONSTRAINT "CHK_settlements_different_participants" CHECK (from_participant_id <> to_participant_id), CONSTRAINT "CHK_settlements_amount_positive" CHECK (amount > 0), CONSTRAINT "PK_5f523ce152b84e818bff9467aab" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_settlements_group" ON "settlements"  ("group_id") `);
        await queryRunner.query(`CREATE TABLE "groups" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(100) NOT NULL, "description" text, "share_token" character varying(64) NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_659d1483316afb28afd3a90646e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_400fd2264fe14990c9013c657c" ON "groups"  ("share_token") `);
        await queryRunner.query(`ALTER TABLE "participants" ADD CONSTRAINT "FK_d362e8c1c06f89fbbe0817f6b76" FOREIGN KEY ("group_id") REFERENCES "groups"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "expense_shares" ADD CONSTRAINT "FK_07f2ba1f3ce16fa4bf7cb10231e" FOREIGN KEY ("expense_id") REFERENCES "expenses"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "expense_shares" ADD CONSTRAINT "FK_73dbc6a8484ccac68ca756d027d" FOREIGN KEY ("participant_id") REFERENCES "participants"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "expenses" ADD CONSTRAINT "FK_d4e9271763ee685f5d746a4e550" FOREIGN KEY ("group_id") REFERENCES "groups"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "expenses" ADD CONSTRAINT "FK_846b0e68882344c4de16ebc80ba" FOREIGN KEY ("payer_id") REFERENCES "participants"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "settlements" ADD CONSTRAINT "FK_6c8f4669439022b4a709819e975" FOREIGN KEY ("group_id") REFERENCES "groups"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "settlements" ADD CONSTRAINT "FK_e0c0e66bc5f52af3a665deb76fe" FOREIGN KEY ("from_participant_id") REFERENCES "participants"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "settlements" ADD CONSTRAINT "FK_9202ec199a2078e6fb005a39b42" FOREIGN KEY ("to_participant_id") REFERENCES "participants"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "settlements" DROP CONSTRAINT "FK_9202ec199a2078e6fb005a39b42"`);
        await queryRunner.query(`ALTER TABLE "settlements" DROP CONSTRAINT "FK_e0c0e66bc5f52af3a665deb76fe"`);
        await queryRunner.query(`ALTER TABLE "settlements" DROP CONSTRAINT "FK_6c8f4669439022b4a709819e975"`);
        await queryRunner.query(`ALTER TABLE "expenses" DROP CONSTRAINT "FK_846b0e68882344c4de16ebc80ba"`);
        await queryRunner.query(`ALTER TABLE "expenses" DROP CONSTRAINT "FK_d4e9271763ee685f5d746a4e550"`);
        await queryRunner.query(`ALTER TABLE "expense_shares" DROP CONSTRAINT "FK_73dbc6a8484ccac68ca756d027d"`);
        await queryRunner.query(`ALTER TABLE "expense_shares" DROP CONSTRAINT "FK_07f2ba1f3ce16fa4bf7cb10231e"`);
        await queryRunner.query(`ALTER TABLE "participants" DROP CONSTRAINT "FK_d362e8c1c06f89fbbe0817f6b76"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_400fd2264fe14990c9013c657c"`);
        await queryRunner.query(`DROP TABLE "groups"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_settlements_group"`);
        await queryRunner.query(`DROP TABLE "settlements"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_expenses_group_date"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_expenses_payer"`);
        await queryRunner.query(`DROP TABLE "expenses"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_expense_shares_participant"`);
        await queryRunner.query(`DROP TABLE "expense_shares"`);
        await queryRunner.query(`DROP TABLE "participants"`);
    }

}
