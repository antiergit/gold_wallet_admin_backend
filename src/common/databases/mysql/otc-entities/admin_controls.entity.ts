import { Table, Column, Model, DataType, PrimaryKey, AutoIncrement, AllowNull } from 'sequelize-typescript';

@Table({
    tableName: 'admin_controls',
    timestamps: false
})
export class OtcAdminControls extends Model<OtcAdminControls> {
    @PrimaryKey
    @AutoIncrement
    @Column({
        type: DataType.INTEGER,
        allowNull: false
    })
    id!: number;

    @AllowNull(true)
    @Column({
        type: DataType.INTEGER,
        field: 'coin_id'
    })
    coin_id!: number | null;

    @AllowNull(true)
    @Column({
        type: DataType.STRING,
        field: 'control'
    })
    control!: string | null;

    @AllowNull(true)
    @Column({
        type: DataType.STRING,
        field: 'value'
    })
    value!: string | null;

    @AllowNull(true)
    @Column({
        type: DataType.DATE,
        field: 'created_at'
    })
    created_at!: Date | null;

    @AllowNull(true)
    @Column({
        type: DataType.DATE,
        field: 'updated_at'
    })
    updated_at!: Date | null;
}

export default OtcAdminControls;

