import { DataTypes, Model } from 'sequelize'
import { sequelize } from '@/config/db'
import { User } from './user.model'

export class News extends Model {
  declare public id: number
  declare public title: string
  declare public content: string
  declare public authorId: string
  declare public createdAt: Date
  declare public updatedAt: Date

  // Associations
  declare public readonly author?: User
}

News.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    authorId: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'author_id',
      references: {
        model: User,
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: 'created_at',
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: 'updated_at',
    },
  },
  {
    sequelize,
    tableName: 'news',
    timestamps: true,
  }
)

// Define associations
User.hasMany(News, { foreignKey: 'authorId', as: 'articles' })
News.belongsTo(User, { foreignKey: 'authorId', as: 'author' })
