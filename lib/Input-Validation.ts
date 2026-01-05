import * as z from "zod";
import { blogCategories } from "./blogCategories";

const forbidden = /^(?!.*(?:Fuck|Motherfucker|Cunt|Gash|Japs eye|Punani|Pussy hole|Cocksucker|Cum|Nonce|Prickteaser|Raped|Slut|Ching Chong|Chinky|Coon|Darky|Gippo|Golliwog|Golly|Half-caste|Jungle Bunny|Kike|Negro|Nigga|Nigger|Nig-nog|Paki|Pikey|Raghead|Sambo|Spade|Spic|Uncle Tom|Wog|Yid|Batty Boy|Butt Bandit|Chick with a Dick|Dyke|Faggot|Fudge Packer|Gender Bender|He-She|Muff Diver|Rugmuncher|Shemale|Shirt Lifter|Tranny|Kike|Yid|Cripple|Mong|Retard|Schizo|Spastic|Window Licker|Behnchod|Chooray|Chamaar|Habshi|habshan|Machod)).*/i;
//courtesy of ofcom: https://www.ofcom.org.uk/siteassets/resources/documents/research-and-data/tv-radio-and-on-demand-research/tv-research/offensive-language-quick-reference-guide.pdf?msclkid=02d6a4f0c17211ecbdb00c07c1588af4&v=326908 - is false if contains

const passwd = /^(?:(?=.*\d)(?=.*[A-Z])(?=.*[a-z])|(?=.*\d)(?=.*[^A-Za-z0-9])(?=.*[a-z])|(?=.*[^A-Za-z0-9])(?=.*[A-Z])(?=.*[a-z])|(?=.*\d)(?=.*[A-Z])(?=.*[^A-Za-z0-9]))(?!.*(.)\1{2,})[A-Za-z0-9!~<>,;:_=?*+#."&§%°()\|\[\]\-\$\^\@\/]{12,128}$/;
// 12 to 128 character password requiring at least 3 out 4 (uppercase and lowercase letters, numbers and special characters) and no more than 2 equal characters in a row
const allowedCategories = blogCategories;

export const signupUser = z.object({
  email: z.email("Email is not valid"),
  username: z.string().min(4, "The username must be at least 4 chars long").max(16, "The username cant be longer than 16 chars").regex(forbidden, "The username contains profanities"),
  password: z.string().regex(passwd, "Password must be: 12–128 Chars & must have ≥3 out of 4: upper-/lowercase, number, special chars & max 2 of the same chars in a row."),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
});

export const changeEmail = z.object({
  email: z.email("Email is not valid")
});

export const changeUsername = z.object({
  username: z.string().min(4, "The username must be at least 4 chars long").max(16, "The username cant be longer than 16 chars").regex(forbidden, "The username contains profanities")
});

export const changePassword = z.object({
  password: z.string().regex(passwd, "Password must be: 12–128 Chars & must have ≥3 out of 4: upper-/lowercase, number, special chars & max 2 of the same chars in a row."),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
});

export const signInUser = z.object({
  email: z.email("Email is not valid"),
  password: z.string().regex(passwd, "This Password does not match the password rules at signup"),
})

export const blogPost = z.object({
  title: z.string().min(4, "The title must be at least 4 chars long").max(60, "The text cant be more than 60 chars long").regex(forbidden,"The titel contains profanities"),
  text: z.string().min(50, "The text must be at least 50 chars long").max(10000, "The text cant be more than 10000 chars long").regex(forbidden,"The Text contains profanities"),
  category: z.string().refine(v => allowedCategories.includes(v), {
    message: "Invalid category",  
  }),
}) 

export const blogComment = z.object({
  text: z.string().min(5, "The text must be at least 5 chars long").max(100, "The text cant be more than 100 chars long").regex(forbidden,"The Comment contains profanities")
}) 

export const contactForm = z.object({
  name: z.string().min(5, "The text must be at least 5 chars long").max(16, "The text cant be more than 40 chars long").regex(forbidden,"The Comment contains profanities"),
  email: z.email("Email is not valid"),
  message: z.string().min(20, "The text must be at least 20 chars long").max(500, "The text cant be more than 500 chars long").regex(forbidden,"The Comment contains profanities")
}) 


