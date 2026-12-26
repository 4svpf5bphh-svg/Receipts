// The last call home.
export const HOME4 = {
  family: {
    paid: 'Nell’s drawn the house on the back of the last letter from the bank. All three of you are at the windows. You ask why you’re upstairs. “You’re asleep,” she says.',
    late: 'Frankie reads you the letter from the bank. When Nell comes in, the last bit turns into a story about a house that grew legs and went looking for its people.',
    gone: 'The new people have kept the hook by the door. You stand on the pavement and look at somebody else’s coat.'
  },
  parents: {
    paid: 'You ring the ward. “Did you win?” asks your dad. You tell him how it went, from January. Once or twice you hear the sister come in to take the phone away. She leaves it.',
    late: 'You tell your dad what you still owe. “Hang on,” he says. There’s a scrape as he moves the chair up to the bed. “Right. Start again. Did you win?”',
    gone: 'Your mother’s found an exercise book in his drawer. The dates you gave him, in his best hand. He’s left a line under each one for the result.'
  },
  ex: {
    paid: 'There’s a card under the door, signed by both deputies. The tall one has put his home number. He’d like to come and see you wrestle, on a night off.',
    late: 'The deputy lets you ring first. At the other end you can hear a party. “I’ll get it to you,” you say. The music gets quieter. “I know.”',
    gone: 'The deputy takes his share. You ask him to wait. For once you’ve got a letter to send back.'
  },
  pills: {
    paid: 'He tears your page out and offers it to you. You ask for the telephone instead. You give the doctor your own name.',
    late: 'You tell the doctor who you owe and what for. He asks you to sit down. You tell him the rest.',
    gone: 'You leave the clinic’s number on the mirror.'
  },
  drink: {
    paid: 'There’s a meeting at midnight. You put the chairs out in a ring. By the time you’ve made the tea somebody’s kept you a seat.',
    late: 'You take the letter about the money to the meeting. You read it out. Afterwards somebody sits with you while you write back.',
    gone: 'You ring the number on the card. You tell them you’ve been drinking again. They tell you where the meeting is. You know the way.'
  },
  business: {
    paid: 'The girl at the school rings. She’s got a match in January and she wants you in her corner. You get the new diary out. It’s the first thing in it.',
    late: 'You go to the school with what you’ve got. The old man writes down what’s short. You ask if he’d take a Saturday morning with the beginners.',
    gone: 'There’s a light on at the school. You can hear them landing, one after the other. You stand outside till the smallest one gets it right.'
  }
};
export const homeLine = S => HOME4[S.burden][S.people.you.terms?.lost ? 'gone' : S.bills.some(b => b.who === 'burden') ? 'late' : 'paid'];
