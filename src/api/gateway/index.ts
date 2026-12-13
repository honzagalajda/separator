import { CreateSeparationMutation } from "./create-separation.mutation";
import { FetchStemFileMutation } from "./fetch-stem-file.mutation";

const gateway = {
  mutations: {
    createSeparation: CreateSeparationMutation,
    fetchStemFile: FetchStemFileMutation,
  },
};

export default gateway;
