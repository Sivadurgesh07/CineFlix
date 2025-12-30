import datetime
import calendar
import os

birth_date = datetime.date(2005, 6, 16)
today = datetime.date.today()
days_from_birth = (today - birth_date).days
print('days_from_birth: ',days_from_birth)
print('time: ',datetime.datetime.now().time())
print('month: \n',calendar.month(2025, 11))   

print('--------------------------------\n')


print(os.listdir())
print(os.mkdir('Temp1'))