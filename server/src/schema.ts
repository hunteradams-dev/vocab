import {
  GraphQLObjectType,
  GraphQLString,
  GraphQLSchema,
  GraphQLID,
  GraphQLList,
  GraphQLNonNull,
} from "graphql";
import prisma from "./db";

const WordType: GraphQLObjectType = new GraphQLObjectType({
  name: "Word",
  fields: () => ({
    id: { type: GraphQLID },
    term: { type: GraphQLString },
    definition: { type: GraphQLString },
    synonyms: { type: new GraphQLList(WordType) },
    antonyms: { type: new GraphQLList(WordType) },
  }),
});

const RootQuery = new GraphQLObjectType({
  name: "RootQueryType",
  fields: {
    words: {
      type: new GraphQLList(WordType),
      resolve() {
        return prisma.word.findMany({
          include: {
            synonyms: true,
            antonyms: true,
          },
        });
      },
    },
    word: {
      type: WordType,
      args: { id: { type: new GraphQLNonNull(GraphQLID) } },
      resolve(parent, args) {
        return prisma.word.findUnique({
          where: { id: Number(args.id) },
          include: {
            synonyms: true,
            antonyms: true,
          },
        });
      },
    },
  },
});

const Mutation = new GraphQLObjectType({
  name: "Mutation",
  fields: {
    addWord: {
      type: WordType,
      args: {
        term: { type: new GraphQLNonNull(GraphQLString) },
        definition: { type: GraphQLString },
      },
      resolve(parent, args) {
        return prisma.word.create({
          data: {
            term: args.term,
            definition: args.definition,
          },
        });
      },
    },
    updateWord: {
      type: WordType,
      args: {
        id: { type: new GraphQLNonNull(GraphQLID) },
        term: { type: GraphQLString },
        definition: { type: GraphQLString },
      },
      resolve(parent, args) {
        return prisma.word.update({
          where: { id: Number(args.id) },
          data: {
            term: args.term || undefined,
            definition: args.definition || undefined,
          },
        });
      },
    },
    deleteWord: {
      type: WordType,
      args: {
        id: { type: new GraphQLNonNull(GraphQLID) },
      },
      resolve(parent, args) {
        return prisma.word.delete({
          where: { id: Number(args.id) },
        });
      },
    },
  },
});

export default new GraphQLSchema({
  query: RootQuery,
  mutation: Mutation,
});
