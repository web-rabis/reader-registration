
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import {dictionaryWithLabel, Dictionary, initRegistrationFormData, RegistrationFormData} from "@/types/api";
import { dictionaryService } from "@/services/dictionary-service";
import { registrationService } from "@/services/registration-service";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "@/contexts/LanguageContext";
import PhoneMaskedInput from "@/components/ui/PhoneMaskedInput.tsx";
import { SearchableSelect } from "@/components/ui/searchable-select";

interface RegistrationFormProps {
  mode?: "create" | "edit";
  registrationId?: number;
}

export function RegistrationForm({ mode = "create", registrationId }: RegistrationFormProps) {
  const navigate = useNavigate();
  const { t, currentLanguage } = useTranslation();
  const [formData, setFormData] = useState<RegistrationFormData>(initRegistrationFormData);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
  const [dictionaries, setDictionaries] = useState<{
    nationalities: Dictionary[];
    genders: Dictionary[];
    educations: Dictionary[];
    socialStatuses: Dictionary[];
    specializations: Dictionary[];
    institutes: Dictionary[];
    faculties: Dictionary[];
    academicDegrees: Dictionary[];
  }>({
    nationalities: [],
    genders: [],
    educations: [],
    socialStatuses: [],
    specializations: [],
    institutes: [],
    faculties: [],
    academicDegrees: [],
  });

  useEffect(() => {
    const loadDictionaries = async () => {
      try {
        const [
          nationalitiesRes,
          gendersRes,
          educationsRes,
          socialStatusesRes,
          specializationsRes,
          institutesRes,
          facultiesRes,
          academicDegreesRes,
        ] = await Promise.all([
            dictionaryService.getNationalities(),
          dictionaryService.getGenders(),
          dictionaryService.getEducations(),
          dictionaryService.getSocialStatuses(),
          dictionaryService.getSpecializations(),
          dictionaryService.getInstitutes(),
          dictionaryService.getFaculties(),
          dictionaryService.getAcademicDegrees(),
        ]);

        setDictionaries({
          nationalities: nationalitiesRes.data,
          genders: gendersRes.data,
          educations: educationsRes.data,
          socialStatuses: socialStatusesRes.data,
          specializations: specializationsRes.data,
          institutes: institutesRes.data,
          faculties: facultiesRes.data,
          academicDegrees: academicDegreesRes.data,
        });
      } catch (error) {
        toast.error(t('loadError'));
      }
        setIsSubmitting(false);
    };

    loadDictionaries();
  }, [t]);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

      // Жёсткая защита от повторной отправки: одного disabled на кнопке
      // недостаточно - между физическим двойным кликом и перерисовкой DOM
      // с новым атрибутом disabled есть зазор, в который второй клик
      // может успеть вызвать этот же обработчик ещё раз. Ранний return
      // здесь не зависит от того, успел ли React перерисовать кнопку.
      if (isSubmitting) {
          return;
      }

      if (!formData.photo){
          alert("Загрузите "+t('photo'));
          return
      }
      if (!formData.iin){
          alert("Введите "+t('iin'));
          return
      }
      if (!formData.firstname){
          alert("Введите "+t('firstName'));
          return
      }
      if (!formData.lastname){
          alert("Введите "+t('lastName'));
          return
      }
      if (!formData.birthDate){
          alert("Введите "+t('birthDate'));
          return
      }
      if (!formData.nationality){
          alert("Выберите "+t('nationality'));
          return
      }
      if (!formData.sex){
          alert("Выберите "+t('gender'));
          return
      }
      if (!formData.phone){
        alert("Введите "+t('phoneNumber'));
        return
      }
      if (!formData.email){
          alert("Введите "+t('email'));
          return
      }
      if (!formData.address){
          alert("Введите "+t('address'));
          return
      }
      setIsSubmitting(true);

    try {
        const res = await registrationService.submit(formData);
        if (res.data.status === "pending" && res.data.alreadyExists) {
            // Бэкенд не создал новую заявку - у этого ИИН уже есть
            // необработанная (см. reader/internal/manager/reader/reader.go
            // Registration) - отдельное сообщение, не "успешно отправлено".
            setFormData(initRegistrationFormData);
            alert(t('pendingApplicationExists')+'\n'+t('ticket')+' №'+res.data.ticketNumber)
        } else if (res.data.status === "pending") {
            setFormData(initRegistrationFormData);
            alert(t('submissionSuccess'))
        } else if (res.data.status === "active") {
            alert(t('renewalReaderRegistration')+'\n'+t('ticket')+' №'+res.data.ticketNumber)
        }
        setIsSubmitting(false);
    } catch (error) {
        alert(t('processingError')+'\n'+error.response?.data.error.message)
        setIsSubmitting(false);
    }
  };
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, photo: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };
  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl text-center">{t('registration')}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="photo">{t('photo')}</Label>
            <Input
              id="photo"
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              max={1000000000000}
              className="transition-all duration-200"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="iin" required={true} requiredLabel={'*'}>{t('iin')}</Label>
              <Input
                id="iin"
                value={formData.iin}
                onChange={(e) => setFormData({ ...formData, iin: e.target.value })}

                maxLength={12}
                className="transition-all duration-200"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="lastName" required={true} requiredLabel={'*'}>{t('lastName')}</Label>
              <Input
                id="lastName"
                value={formData.lastname}
                maxLength={100}
                onChange={(e) => setFormData({ ...formData, lastname: e.target.value })}

                className="transition-all duration-200"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="firstName" required={true} requiredLabel={'*'}>{t('firstName')}</Label>
              <Input
                id="firstName"
                value={formData.firstname}
                maxLength={100}
                onChange={(e) => setFormData({ ...formData, firstname: e.target.value })}

                className="transition-all duration-200"
              />
            </div>

            <div className="space-y-2">
                  <Label htmlFor="firstName">{t('middleName')}</Label>
                  <Input
                      id="middleName"
                      value={formData.middlename}
                      maxLength={100}
                      onChange={(e) => setFormData({ ...formData, middlename: e.target.value })}
                      className="transition-all duration-200"
                  />
              </div>

            <div className="space-y-2">
              <Label htmlFor="birthDate" required={true} requiredLabel={'*'}>{t('birthDate')}</Label>
              <Input
                id="birthDate"
                type="date"
                value={formData.birthDate}
                onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}

                className="transition-all duration-200"
              />
            </div>

              <div className="space-y-2">
                  <Label htmlFor="gender" required={true} requiredLabel={'*'}>{t('gender')}</Label>
                  <SearchableSelect
                      id="gender"
                      searchable={false}
                      items={dictionaries.genders}
                      value={formData.sex}
                      onValueChange={(id) => setFormData({ ...formData, sex: id })}
                      placeholder={t('gender')}
                      getLabel={(item) => dictionaryWithLabel(item).label(currentLanguage)}
                  />
              </div>

              <div className="space-y-2">
                  <Label htmlFor="nationality" required={true} requiredLabel={'*'}>{t('nationality')}</Label>
                  <SearchableSelect
                      id="nationality"
                      items={dictionaries.nationalities}
                      value={formData.nationality}
                      onValueChange={(id) => setFormData({ ...formData, nationality: id })}
                      placeholder={t('nationality')}
                      searchPlaceholder={t('search')}
                      emptyText={t('noResults')}
                  />
              </div>

              <div className="space-y-2">
                  <Label htmlFor="address" required={true} requiredLabel={'*'}>{t('address')}</Label>
                  <Input
                      id="address"
                      value={formData.address}
                      maxLength={100}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}

                  />
              </div>

              <div className="space-y-2">
                  <Label htmlFor="email" required={true} requiredLabel={'*'}>{t('email')}</Label>
                  <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}

                  />
              </div>

              <div className="space-y-2">
                  <Label htmlFor="phoneNumber" required={true} requiredLabel={'*'}>{t('phoneNumber')}</Label>
                  <PhoneMaskedInput
                      id="phoneNumber"
                      value={formData.phone || ""}                // ВАЖНО: дефолт в ""
                      onValueChange={(masked) => setFormData({ ...formData, phone: masked })}

                  />
              </div>

            <div className="space-y-2">
              <Label htmlFor="education">{t('education')}</Label>
              <SearchableSelect
                id="education"
                searchable={false}
                items={dictionaries.educations}
                value={formData.education}
                onValueChange={(id) => setFormData({ ...formData, education: id })}
                placeholder={t('education')}
                getLabel={(item) => dictionaryWithLabel(item).label(currentLanguage)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="socialStatus">{t('socialStatus')}</Label>
              <SearchableSelect
                id="socialStatus"
                searchable={false}
                items={dictionaries.socialStatuses}
                value={formData.socialStatus}
                onValueChange={(id) => setFormData({ ...formData, socialStatus: id })}
                placeholder={t('socialStatus')}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="specialization">{t('specialization')}</Label>
              <SearchableSelect
                id="specialization"
                items={dictionaries.specializations}
                value={formData.speciality}
                onValueChange={(id) => setFormData({ ...formData, speciality: id })}
                placeholder={t('specialization')}
                searchPlaceholder={t('search')}
                emptyText={t('noResults')}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="institute">{t('institute')}</Label>
              <SearchableSelect
                id="institute"
                items={dictionaries.institutes}
                value={formData.institution}
                onValueChange={(id) => setFormData({ ...formData, institution: id })}
                placeholder={t('institute')}
                searchPlaceholder={t('search')}
                emptyText={t('noResults')}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="faculty">{t('faculty')}</Label>
              <SearchableSelect
                id="faculty"
                items={dictionaries.faculties}
                value={formData.faculty}
                onValueChange={(id) => setFormData({ ...formData, faculty: id })}
                placeholder={t('faculty')}
                searchPlaceholder={t('search')}
                emptyText={t('noResults')}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="course">{t('course')}</Label>
              <Input
                id="course"
                value={formData.course}
                maxLength={1}
                onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                className="transition-all duration-200"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="workplace">{t('workplace')}</Label>
              <Input
                id="workplace"
                value={formData.workPlace}
                maxLength={40}
                onChange={(e) => setFormData({ ...formData, workPlace: e.target.value })}
                className="transition-all duration-200"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="position">{t('position')}</Label>
              <Input
                id="position"
                value={formData.position}
                maxLength={45}
                onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                className="transition-all duration-200"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="academicDegree">{t('academicDegree')}</Label>
              <SearchableSelect
                id="academicDegree"
                items={dictionaries.academicDegrees}
                value={formData.academicDegree}
                onValueChange={(id) => setFormData({ ...formData, academicDegree: id })}
                placeholder={t('academicDegree')}
                searchPlaceholder={t('search')}
                emptyText={t('noResults')}
              />
            </div>


          </div>

          <Button type="submit" className="w-full"  disabled={isSubmitting || isSubmitted}>
            {t('submit')}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
